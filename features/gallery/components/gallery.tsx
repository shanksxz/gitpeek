"use client";

import { useState } from "react";
import { useQueryStates } from "nuqs";

import { RepoTreeError } from "@/features/github/lib/fetch-repo-tree";
import { useDebouncedQuerySearch } from "@/features/gallery/hooks/use-debounced-query-search";
import { useImageFilter } from "@/features/gallery/hooks/use-image-filter";
import { useRepoTree } from "@/features/gallery/hooks/use-repo-tree";
import { filterParsers } from "@/features/gallery/lib/filter-parsers";
import type { ParsedGithubUrl } from "@/features/github/types";

import { FilterBar } from "./filter-bar";
import { GalleryLightbox } from "./gallery-lightbox";
import { EmptyState, ErrorBanner, RepoTreeErrorBanner } from "./gallery-feedback";
import { GalleryHeader } from "./gallery-header";
import { VirtualGrid } from "./virtual-grid";

export function Gallery({ repo }: { repo: ParsedGithubUrl }) {
  const [filters, setFilters] = useQueryStates(filterParsers);
  const [activeImageId, setActiveImageId] = useState<string | null>(null);
  const repoQuery = useRepoTree(repo);
  const isInitialLoad = repoQuery.isPending;
  const isRefreshing = repoQuery.isFetching && !isInitialLoad;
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
  const { filteredImages, folders } = useImageFilter(repoQuery.images, {
    ...filters,
    search: deferredSearch,
  });

  // Drop the selection once its image leaves the list. Clearing it (rather than just hiding the
  // lightbox) keeps it from reopening by itself if the image comes back.
  if (activeImageId && !filteredImages.some((image) => image.id === activeImageId)) {
    setActiveImageId(null);
  }

  const hasFilters =
    filters.type !== "all" ||
    filters.folder !== "all" ||
    searchInput.trim().length > 0 ||
    filters.sort !== "path";

  const treeError = repoQuery.error instanceof RepoTreeError ? repoQuery.error : null;

  return (
    <section className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 md:py-10">
      <GalleryHeader
        repo={repo}
        resolvedBranch={repoQuery.data?.branch}
        isInitialLoad={isInitialLoad}
        isRefreshing={isRefreshing}
        imageCount={repoQuery.images.length}
        treeObjectCount={repoQuery.data?.tree.length ?? 0}
      />

      <div className="flex min-h-0 flex-col gap-6">
        {treeError ? <RepoTreeErrorBanner error={treeError} /> : null}

        {repoQuery.data?.truncated ? (
          <ErrorBanner
            title="Large repository response was truncated"
            message="GitHub cut the recursive tree short. Results may be incomplete for this repo."
          />
        ) : null}

        <FilterBar
          disabled={isInitialLoad}
          loading={isInitialLoad}
          refreshing={isRefreshing}
          filters={filters}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          setFilters={updateFilters}
          folders={folders}
          visibleCount={filteredImages.length}
          totalCount={repoQuery.images.length}
        />

        {isInitialLoad ? (
          <VirtualGrid images={[]} isLoading onOpen={() => undefined} />
        ) : filteredImages.length > 0 ? (
          <VirtualGrid
            images={filteredImages}
            isLoading={false}
            onOpen={(index) => setActiveImageId(filteredImages[index]?.id ?? null)}
          />
        ) : treeError ? null : (
          <EmptyState hasRepo hasFilters={hasFilters} />
        )}
      </div>

      <GalleryLightbox
        images={filteredImages}
        activeImageId={activeImageId}
        open={activeImageId !== null}
        onClose={() => setActiveImageId(null)}
        onNavigate={(imageId) => setActiveImageId(imageId)}
      />
    </section>
  );
}
