import { githubUrl } from "@/features/github/lib/github-url";
import type { ParsedGithubUrl } from "@/features/github/types";

/** Splits a pathname into decoded segments, or returns null if its percent-encoding is broken. */
function normalizeGithubPathname(pathname: string): string[] | null {
  try {
    return pathname
      .split("/")
      .filter(Boolean)
      .map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }
}

function parseShorthand(input: string): ParsedGithubUrl | null {
  const match = input.match(/^([^/\s]+)\/([^/\s@]+)(?:@(.+))?$/);
  if (!match) return null;

  const [, owner, rawRepo, branch] = match;
  if (!owner || !rawRepo) return null;

  const repo = rawRepo.replace(/\.git$/i, "");
  if (!repo) return null;

  if (branch) {
    return {
      owner,
      repo,
      branch,
      sourceUrl: githubUrl({ owner, repo, branch }),
    };
  }

  return {
    owner,
    repo,
    sourceUrl: githubUrl({ owner, repo }),
  };
}

export function parseGithubRepoUrl(input: string): ParsedGithubUrl | null {
  const trimmed = input.trim();

  if (!trimmed) return null;

  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return parseShorthand(trimmed);
  }

  if (!["http:", "https:"].includes(url.protocol)) return parseShorthand(trimmed);
  if (!["github.com", "www.github.com"].includes(url.hostname)) return null;
  if (url.search || url.hash) return null;

  const segments = normalizeGithubPathname(url.pathname);
  if (!segments || segments.length < 2) return null;

  const [owner, repo, kind, ...rest] = segments;
  if (!owner || !repo) return null;

  const normalizedRepo = repo.replace(/\.git$/i, "");
  if (!normalizedRepo) return null;

  if (!kind) {
    return {
      owner,
      repo: normalizedRepo,
      sourceUrl: githubUrl({ owner, repo: normalizedRepo }),
    };
  }

  if (kind !== "tree" || rest.length === 0) {
    return null;
  }

  const branch = rest.join("/");
  if (!branch) return null;

  return {
    owner,
    repo: normalizedRepo,
    branch,
    sourceUrl: githubUrl({ owner, repo: normalizedRepo, branch }),
  };
}
