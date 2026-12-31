import Link from "next/link";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { RepoImage } from "@/features/gallery/types";
import { RepoTreeError } from "@/features/github/lib/fetch-repo-tree";

import { RetryTime } from "./retry-time";

const errorTitles: Partial<Record<RepoTreeError["code"], string>> = {
  RATE_LIMIT: "GitHub rate limit reached",
  NOT_FOUND: "Repo not found",
};

const NOT_FOUND_HINT = "Check the spelling, and make sure the repo is public.";

interface RepoErrorStateProps {
  error: Error;
  onRetry: () => void;
}

export function RepoErrorState({ error, onRetry }: RepoErrorStateProps) {
  const isTreeError = error instanceof RepoTreeError;
  const isNotFound = isTreeError && error.code === "NOT_FOUND";
  const title = (isTreeError && errorTitles[error.code]) || "Couldn’t load this repo";

  return (
    <div className="max-w-md py-16">
      <div role="alert">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-2 text-muted-foreground">
          {isTreeError ? error.message : "Check your connection and try again."}{" "}
          {isNotFound ? NOT_FOUND_HINT : null}
        </p>
      </div>
      {isTreeError && error.retryAt !== null ? <RetryTime retryAt={error.retryAt} /> : null}
      <div className="mt-6 flex flex-wrap gap-2">
        {isNotFound ? null : (
          <Button className="h-9 px-4 text-sm" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Button asChild variant={isNotFound ? "default" : "outline"} className="h-9 px-4 text-sm">
          <Link href="/">Try another repo</Link>
        </Button>
      </div>
    </div>
  );
}

interface MissingImageNoticeProps {
  imageId: string | null;
  /** Every image in the repo, once it has loaded. */
  images: RepoImage[] | null;
  onDismiss: () => void;
}

/** Shown when a link points to an image that has since been moved or deleted. */
export function MissingImageNotice({ imageId, images, onDismiss }: MissingImageNoticeProps) {
  if (!imageId || !images || images.some((image) => image.id === imageId)) return null;

  return (
    <div role="alert" className="flex items-start gap-2 rounded-md bg-muted py-2 pr-2 pl-4 text-sm">
      <p className="min-w-0 flex-1 py-1.5 wrap-anywhere">
        This link’s image isn’t here. It may have been moved or deleted:{" "}
        <span className="text-muted-foreground">{imageId}</span>
      </p>
      <Button variant="ghost" size="icon" aria-label="Dismiss" onClick={onDismiss}>
        <X aria-hidden="true" />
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
