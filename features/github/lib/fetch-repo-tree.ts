import axios, { HttpStatusCode, type AxiosResponse } from "axios";

import type {
  GithubRepoResponse,
  GithubTreeResponse,
  ParsedGithubUrl,
} from "@/features/github/types";

const GITHUB_API_BASE = "https://api.github.com";

export class RepoTreeError extends Error {
  code: "NOT_FOUND" | "RATE_LIMIT" | "TRUNCATED" | "UNKNOWN";
  /** When a rate limit ends, in milliseconds since 1970, if GitHub said. */
  retryAt: number | null;

  constructor(message: string, code: RepoTreeError["code"], retryAt: number | null = null) {
    super(message);
    this.code = code;
    this.retryAt = retryAt;
  }
}

export interface RepoTreeResult {
  owner: string;
  repo: string;
  branch: string;
  sha: string;
  tree: GithubTreeResponse["tree"];
  truncated: boolean;
}

interface GithubErrorResponse {
  message?: string;
}

async function githubGet<T>(url: string, signal?: AbortSignal) {
  return axios.get<T>(url, {
    headers: {
      Accept: "application/vnd.github+json",
    },
    signal,
    validateStatus: () => true,
  });
}

interface GithubStatus {
  status: number;
  remaining?: string;
  /** When the hourly limit starts over, in seconds since 1970. */
  resetAt?: string;
  /** Seconds to wait. */
  retryAfter?: string;
  message?: string;
}

function readStatus({ status, headers, data }: AxiosResponse<unknown>): GithubStatus {
  return {
    status,
    remaining: headers["x-ratelimit-remaining"],
    resetAt: headers["x-ratelimit-reset"],
    retryAfter: headers["retry-after"],
    message: (data as GithubErrorResponse | undefined)?.message,
  };
}

function isGithubRateLimit({ status, remaining, retryAfter, message }: GithubStatus) {
  if (status === HttpStatusCode.TooManyRequests) return true;
  if (retryAfter) return true;
  if (status === HttpStatusCode.Forbidden && remaining === "0") return true;
  if (status !== HttpStatusCode.Forbidden || !message) return false;

  const normalizedMessage = message.toLowerCase();
  return normalizedMessage.includes("rate limit");
}

function getRetryAt({ remaining, resetAt, retryAfter }: GithubStatus): number | null {
  const waitSeconds = Number(retryAfter);
  if (waitSeconds > 0) return Date.now() + waitSeconds * 1000;
  const resetSeconds = Number(resetAt);
  return remaining === "0" && resetSeconds > 0 ? resetSeconds * 1000 : null;
}

function throwForGithubStatus(response: AxiosResponse<unknown>) {
  const github = readStatus(response);
  const { status } = github;

  if (status === HttpStatusCode.NotFound) {
    throw new RepoTreeError("Repo or branch could not be found.", "NOT_FOUND");
  }

  if (isGithubRateLimit(github)) {
    const retryAt = getRetryAt(github);
    const reason =
      github.remaining === "0"
        ? "GitHub allows 60 requests an hour without signing in, and your network has used them all."
        : "GitHub is getting too many requests from your network.";
    throw new RepoTreeError(
      retryAt === null ? `${reason} Wait a few minutes, then try again.` : reason,
      "RATE_LIMIT",
      retryAt,
    );
  }

  if (status < HttpStatusCode.Ok || status >= HttpStatusCode.MultipleChoices) {
    throw new RepoTreeError("GitHub request failed. Try again in a moment.", "UNKNOWN");
  }
}

async function fetchDefaultBranch({
  repo,
  signal,
}: {
  repo: ParsedGithubUrl;
  signal?: AbortSignal;
}) {
  const response = await githubGet<GithubRepoResponse>(
    `${GITHUB_API_BASE}/repos/${repo.owner}/${repo.repo}`,
    signal,
  );

  throwForGithubStatus(response);

  return response.data.default_branch;
}

async function fetchTreeForBranch({
  owner,
  repo,
  branch,
  signal,
}: {
  owner: string;
  repo: string;
  branch: string;
  signal?: AbortSignal;
}) {
  const response = await githubGet<GithubTreeResponse>(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    signal,
  );

  throwForGithubStatus(response);

  return response.data;
}

export async function fetchGithubTree({
  repo,
  signal,
}: {
  repo: ParsedGithubUrl;
  signal?: AbortSignal;
}): Promise<RepoTreeResult> {
  const branch = repo.branch ?? (await fetchDefaultBranch({ repo, signal }));
  const payload = await fetchTreeForBranch({
    owner: repo.owner,
    repo: repo.repo,
    branch,
    signal,
  });

  return {
    owner: repo.owner,
    repo: repo.repo,
    branch,
    sha: payload.sha,
    tree: payload.tree,
    truncated: payload.truncated,
  };
}

/** Branch names, up to the 100 GitHub returns in one request. */
export async function fetchGithubBranches({
  owner,
  repo,
  signal,
}: {
  owner: string;
  repo: string;
  signal?: AbortSignal;
}): Promise<string[]> {
  const response = await githubGet<Array<{ name: string }>>(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/branches?per_page=100`,
    signal,
  );

  throwForGithubStatus(response);

  return response.data.map((branch) => branch.name);
}
