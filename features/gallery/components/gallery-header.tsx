import { ArrowUpRight, GitBranch } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ParsedGithubUrl } from "@/features/github/types";

interface GalleryHeaderProps {
  repo: ParsedGithubUrl;
  branch: string | undefined;
  status: string;
}

export function GalleryHeader({ repo, branch, status }: GalleryHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere md:text-3xl">
          <span className="font-normal text-muted-foreground">{repo.owner}/</span>
          {repo.repo}
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <p role="status" className="tabular-nums">
            {status}
          </p>
          {branch ? (
            <span className="flex min-w-0 items-center gap-1.5 font-mono wrap-anywhere">
              <GitBranch className="size-4 shrink-0" aria-hidden="true" />
              <span className="sr-only">Branch</span>
              {branch}
            </span>
          ) : null}
        </div>
      </div>
      <Button asChild variant="outline" className="text-sm">
        <a href={repo.sourceUrl} target="_blank" rel="noopener noreferrer">
          <span className="sr-only sm:not-sr-only">View on GitHub</span>
          <ArrowUpRight aria-hidden="true" />
        </a>
      </Button>
    </header>
  );
}
