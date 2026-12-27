import { z } from "zod";

const STORAGE_KEY = "gitpeek-recent-repos";
const MAX_RECENT = 6;

const recentReposSchema = z.array(
  z.object({ owner: z.string(), repo: z.string(), branch: z.string().optional() }),
);

export type RecentRepo = z.infer<typeof recentReposSchema>[number];

function isSameRepo(a: RecentRepo, b: RecentRepo): boolean {
  return (
    a.owner.toLowerCase() === b.owner.toLowerCase() &&
    a.repo.toLowerCase() === b.repo.toLowerCase() &&
    a.branch === b.branch
  );
}

export function parseRecentRepos(stored: string | null): RecentRepo[] {
  if (!stored) return [];
  try {
    return recentReposSchema.catch([]).parse(JSON.parse(stored));
  } catch {
    return [];
  }
}

/** Puts a repo first, without duplicates, and drops the oldest past the limit. */
export function addRecentRepo(recent: RecentRepo[], added: RecentRepo): RecentRepo[] {
  return [added, ...recent.filter((repo) => !isSameRepo(repo, added))].slice(0, MAX_RECENT);
}

// Storage can be blocked or full. Recent repos are a convenience, so failures are ignored.
function readStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

const listeners = new Set<() => void>();

function writeStorage(repos: RecentRepo[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(repos));
  } catch {
    return;
  }
  listeners.forEach((notify) => notify());
}

export function rememberRepo(repo: RecentRepo) {
  writeStorage(addRecentRepo(parseRecentRepos(readStorage()), repo));
}

export function clearRecentRepos() {
  writeStorage([]);
}

/** For useSyncExternalStore: the raw string stays equal between reads until it changes. */
export const recentReposStore = {
  subscribe(notify: () => void) {
    listeners.add(notify);
    window.addEventListener("storage", notify);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", notify);
    };
  },
  getSnapshot: readStorage,
  getServerSnapshot: () => null,
};
