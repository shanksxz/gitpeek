"use client";

import { useEffect, useState } from "react";
import { useQueryStates } from "nuqs";

import { useDebouncedQuerySearch } from "@/features/gallery/hooks/use-debounced-query-search";
import { useImageFilter } from "@/features/gallery/hooks/use-image-filter";
import { useRepoTree } from "@/features/gallery/hooks/use-repo-tree";
import { filterParsers } from "@/features/gallery/lib/filter-parsers";
import { rememberRepo } from "@/features/github/lib/recent-repos";
import type { ParsedGithubUrl } from "@/features/github/types";

import { FilterBar } from "./filter-bar";
import { EmptyState, RepoErrorState, TruncatedNotice } from "./gallery-feedback";
import { GalleryHeader } from "./gallery-header";
import { GalleryLightbox } from "./gallery-lightbox";
import { GridSkeleton, VirtualGrid } from "./virtual-grid";

function describeCount(visible: number, total: number): string {
  const totalLabel = `${total.toLocaleString("en")} ${total === 1 ? "image" : "images"}`;
  return visible === total ? totalLabel : `${visible.toLocaleString("en")} of ${totalLabel}`;
}

export function Gallery({ repo }: { repo: ParsedGithubUrl }) {
  const [filters, setFilters] = useQueryStates(filterParsers);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const { data, error, images, isPending } = useRepoTree(repo);
  const isLoaded = data !== undefined;
  const { owner, repo: name, branch } = repo;

  useEffect(() => {
    if (isLoaded) rememberRepo({ owner, repo: name, branch });
  }, [isLoaded, owner, name, branch]);

  const updateFilters = (update: Partial<typeof filters>) => {
    void setFilters(update, {
      history: "replace",
      scroll: false,
    });
  };
  const { deferredSearch, searchInput, setSearchInput } = useDebouncedQuerySearch({
    search: filters.search,
    onSearchCommit: (search) => updateFilters({ search }),
  });
  const { filteredImages, folders, formats } = useImageFilter(images, {
    ...filters,
    search: deferredSearch,
  });

  // Drop the selection once its image leaves the list. Clearing it (rather than just hiding the
  // lightbox) keeps it from reopening by itself if the image comes back.
  if (activeImageId && !filteredImages.some((image) => image.id === activeImageId)) {
    setActiveImageId(null);
  }

  const hasFilters =
    filters.type !== "all" || filters.folder !== "all" || searchInput.trim().length > 0;

  const clearFilters = () => {
    setSearchInput("");
    updateFilters({ type: "all", folder: "all", search: "" });
  };

  const describeStatus = () => {
    if (isPending) return "Scanning repo…";
    return data ? describeCount(filteredImages.length, images.length) : "";
  };

  const renderResults = () => {
    if (isPending) return <GridSkeleton />;
    if (filteredImages.length === 0) {
      return <EmptyState hasFilters={hasFilters} onClearFilters={clearFilters} />;
    }
    return <VirtualGrid images={filteredImages} onOpen={setActiveImageId} />;
  };

  return (
    <div
      data-backdrop={filters.backdrop}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pt-6 md:px-6 md:pt-8"
    >
      <GalleryHeader repo={repo} branch={data?.branch ?? repo.branch} status={describeStatus()} />

      {error && !data ? (
        <RepoErrorState error={error} />
      ) : (
        <>
          <FilterBar
            disabled={isPending}
            filters={filters}
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            setFilters={updateFilters}
            folders={folders}
            formats={formats}
            totalCount={images.length}
          />
          {data?.truncated ? <TruncatedNotice /> : null}
          <div className="pt-2">{renderResults()}</div>
        </>
      )}

      <GalleryLightbox
        images={filteredImages}
        activeImageId={activeImageId}
        backdrop={filters.backdrop}
        onBackdropChange={(backdrop) => updateFilters({ backdrop })}
        onClose={() => setActiveImageId(null)}
        onNavigate={setActiveImageId}
      />
    </div>
  );
}
