import Link from "next/link";

import { Button } from "@/components/ui/button";
import { RepoTreeError } from "@/features/github/lib/fetch-repo-tree";

const errorTitles: Partial<Record<RepoTreeError["code"], string>> = {
  RATE_LIMIT: "GitHub rate limit reached",
  NOT_FOUND: "Repo not found",
};

const NOT_FOUND_HINT = "Check the spelling, and make sure the repo is public.";

export function RepoErrorState({ error }: { error: Error }) {
  const isTreeError = error instanceof RepoTreeError;
  const title = (isTreeError && errorTitles[error.code]) || "Couldn’t load this repo";

  return (
    <div role="alert" className="max-w-md py-16">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-muted-foreground">
        {isTreeError ? error.message : "Check your connection and try again."}{" "}
        {isTreeError && error.code === "NOT_FOUND" ? NOT_FOUND_HINT : null}
      </p>
      <Button asChild className="mt-6 h-9 px-4 text-sm">
        <Link href="/">Try another repo</Link>
      </Button>
    </div>
  );
}

export function TruncatedNotice() {
  return (
    <p role="status" className="rounded-md bg-muted px-4 py-3 text-sm">
      This repo is too large for GitHub to list in full, so some images may be missing.
    </p>
  );
}

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
}

export function EmptyState({ hasFilters, onClearFilters }: EmptyStateProps) {
  return (
    <div className="max-w-md py-16">
      <h2 className="text-xl font-semibold tracking-tight">
        {hasFilters ? "No images match your filters" : "No images in this repo"}
      </h2>
      <p className="mt-2 text-muted-foreground">
        {hasFilters
          ? "Try a different search, format or folder."
          : "We didn’t find any PNG, JPG, GIF, SVG, WebP, AVIF, BMP or ICO files."}
      </p>
      {hasFilters ? (
        <Button variant="outline" className="mt-6 h-9 px-4 text-sm" onClick={onClearFilters}>
          Clear filters
        </Button>
      ) : (
        <Button asChild className="mt-6 h-9 px-4 text-sm">
          <Link href="/">Try another repo</Link>
        </Button>
      )}
    </div>
  );
}
