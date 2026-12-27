import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ParsedGithubUrl } from "@/features/github/types";

import { BranchPicker } from "./branch-picker";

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
          {branch ? <BranchPicker owner={repo.owner} repo={repo.repo} current={branch} /> : null}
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
