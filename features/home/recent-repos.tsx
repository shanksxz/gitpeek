"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";

import { galleryHref } from "@/features/github/lib/gallery-href";
import {
  clearRecentRepos,
  parseRecentRepos,
  recentReposStore,
} from "@/features/github/lib/recent-repos";

export function RecentRepos() {
  const stored = useSyncExternalStore(
    recentReposStore.subscribe,
    recentReposStore.getSnapshot,
    recentReposStore.getServerSnapshot,
  );
  const repos = useMemo(() => parseRecentRepos(stored), [stored]);

  if (repos.length === 0) return null;

  return (
    <section aria-labelledby="recent-heading" className="mt-10">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="recent-heading" className="font-medium">
          Recently opened
        </h2>
        <button
          type="button"
          onClick={clearRecentRepos}
          className="cursor-pointer rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          Clear
        </button>
      </div>
      <ul className="mt-3 flex flex-wrap gap-2">
        {repos.map(({ owner, repo, branch }) => (
          <li key={`${owner}/${repo}@${branch ?? ""}`} className="max-w-full">
            <Link
              href={galleryHref({ owner, repo, branch })}
              className="block truncate rounded-md bg-secondary px-3 py-1.5 text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {owner}/{repo}
              {branch ? <span className="text-muted-foreground">@{branch}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
