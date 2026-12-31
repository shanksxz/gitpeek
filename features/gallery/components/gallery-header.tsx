import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ParsedGithubUrl } from "@/features/github/types";

import { BranchPicker } from "./branch-picker";

interface GalleryHeaderProps {
  repo: ParsedGithubUrl;
  branch: string | undefined;
  status: string;
  /** Extra controls, shown before the GitHub link. */
  children: ReactNode;
}

export function GalleryHeader({ repo, branch, status, children }: GalleryHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere md:text-3xl">
          <span className="font-normal text-muted-foreground">{repo.owner}/</span>
          {repo.repo}
        </h1>
        <div className="mt-1 flex min-h-7 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <p role="status" className="tabular-nums">
            {status}
          </p>
          {branch ? <BranchPicker owner={repo.owner} repo={repo.repo} current={branch} /> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {children}
        <Button asChild variant="outline" className="text-sm">
          <a href={repo.sourceUrl} target="_blank" rel="noopener noreferrer">
            <span className="sr-only sm:not-sr-only">View on GitHub</span>
            <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </header>
  );
}
