import type { ParsedGithubUrl } from "@/features/github/types";

interface GalleryHeaderProps {
  repo: ParsedGithubUrl;
  resolvedBranch: string | undefined;
  isInitialLoad: boolean;
  isRefreshing: boolean;
  imageCount: number;
  treeObjectCount: number;
}

export function GalleryHeader({
  repo,
  resolvedBranch,
  isInitialLoad,
  isRefreshing,
  imageCount,
  treeObjectCount,
}: GalleryHeaderProps) {
  const branchLabel =
    resolvedBranch ?? (isInitialLoad ? "Loading branch…" : (repo.branch ?? "Unknown"));

  return (
    <header className="space-y-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
          <span className="text-muted-foreground">{repo.owner}</span>
          <span className="text-muted-foreground">/</span>
          <span>{repo.repo}</span>
        </h1>
        <span className="rounded-full border border-red-500/25 bg-red-500/10 px-2.5 py-0.5 text-xs font-medium text-red-600 dark:text-red-300">
          {branchLabel}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">
        {isInitialLoad
          ? "Scanning the repository tree…"
          : "Every image file we found in this repo."}
      </p>
      <p className="text-xs text-muted-foreground">
        {isInitialLoad ? (
          "…"
        ) : (
          <>
            <span className="font-medium text-foreground">{imageCount}</span> images
            <span className="mx-2 text-border">·</span>
            <span>{treeObjectCount}</span> tree objects
            {isRefreshing ? (
              <>
                <span className="mx-2 text-border">·</span>
                Refreshing…
              </>
            ) : null}
            <span className="mx-2 text-border">·</span>
            GitHub API
          </>
        )}
      </p>
    </header>
  );
}
