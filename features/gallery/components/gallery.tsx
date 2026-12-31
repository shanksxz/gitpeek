"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryStates } from "nuqs";

import { useActiveImage } from "@/features/gallery/hooks/use-active-image";
import { useDebouncedQuerySearch } from "@/features/gallery/hooks/use-debounced-query-search";
import { useImageFilter } from "@/features/gallery/hooks/use-image-filter";
import { useIsSlow } from "@/features/gallery/hooks/use-is-slow";
import { useImageSelection } from "@/features/gallery/hooks/use-image-selection";
import { useZipDownload } from "@/features/gallery/hooks/use-zip-download";
import { totalBytes } from "@/features/gallery/lib/zip-images";
import { useRepoTree } from "@/features/gallery/hooks/use-repo-tree";
import { filterParsers } from "@/features/gallery/lib/filter-parsers";
import { hasFolderChoice } from "@/features/gallery/lib/folder-tree";
import type { Backdrop, GalleryView, RepoImage } from "@/features/gallery/types";
import { rememberRepo } from "@/features/github/lib/recent-repos";
import type { ParsedGithubUrl } from "@/features/github/types";

import { FilterBar } from "./filter-bar";
import {
  EmptyState,
  MissingImageNotice,
  RepoErrorState,
  TruncatedNotice,
} from "./gallery-feedback";
import { FolderSidebar } from "./folder-sidebar";
import { GalleryHeader } from "./gallery-header";
import { GalleryLightbox } from "./gallery-lightbox";
import { GalleryShortcuts } from "./gallery-shortcuts";
import { SelectionBar } from "./selection-bar";
import { GridSkeleton, VirtualGrid } from "./virtual-grid";

function describeCount(visible: number, total: number): string {
  const totalLabel = `${total.toLocaleString("en")} ${total === 1 ? "image" : "images"}`;
  return visible === total ? totalLabel : `${visible.toLocaleString("en")} of ${totalLabel}`;
}

export function Gallery({ repo }: { repo: ParsedGithubUrl }) {
  const [filters, setFilters] = useQueryStates(filterParsers);
  const { activeImageId, openImage, showImage, closeImage } = useActiveImage();
  const { data, error, images, isPending, refetch } = useRepoTree(repo);
  const isSlow = useIsSlow(isPending);
  const searchRef = useRef<HTMLInputElement>(null);
  const isLoaded = data !== undefined;
  const { owner, repo: name, branch } = repo;

  useEffect(() => {
    if (isLoaded) rememberRepo({ owner, repo: name, branch });
  }, [isLoaded, owner, name, branch]);

  const updateFilters = (update: Partial<typeof filters>) => {
    return setFilters(update, {
      history: "replace",
      scroll: false,
    });
  };
  const { deferredSearch, searchInput, setSearchInput } = useDebouncedQuerySearch({
    search: filters.search,
    onSearchCommit: (search) => updateFilters({ search }),
  });
  const { filteredImages, folderCount, folderTree, formats } = useImageFilter(images, {
    ...filters,
    search: deferredSearch,
  });

  const folders = hasFolderChoice(folderTree) ? folderTree : null;

  // Closing the viewer returns to an address from before a backdrop was picked in it, so the pick
  // is also kept here.
  const [pickedBackdrop, setPickedBackdrop] = useState<Backdrop | null>(null);
  const backdrop = pickedBackdrop ?? filters.backdrop;
  const changeBackdrop = (next: Backdrop) => {
    setPickedBackdrop(next);
    void updateFilters({ backdrop: next });
  };

  const handleOpen = async (imageId: string) => {
    // A search typed just before is saved first, or going back to the results would lose it.
    if (searchInput !== filters.search) await updateFilters({ search: searchInput });
    await openImage(imageId);
  };

  const selection = useImageSelection(images, filteredImages);
  const zip = useZipDownload(repo.repo, data?.branch ?? "");

  const canClear = selection.selectedImages.length > 0 && zip.status.step !== "downloading";

  const changeSelection = (change: () => void) => {
    zip.dismiss();
    change();
  };

  const handleDownload = async () => {
    const failed = await zip.download(selection.selectedImages);
    // Leaves the failed images selected, so Download tries just those again.
    if (failed.length > 0) selection.narrowTo(failed);
  };

  const hasFilters =
    filters.type !== "all" || filters.folder !== "all" || searchInput.trim().length > 0;

  const clearFilters = () => {
    setSearchInput("");
    updateFilters({ type: "all", folder: "all", subfolders: true, search: "" });
  };

  const describeStatus = () => {
    if (isPending) return isSlow ? "Still scanning. Big repos take longer." : "Scanning repo…";
    return data ? describeCount(filteredImages.length, images.length) : "";
  };

  return (
    <div
      data-backdrop={backdrop}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 pt-6 md:px-6 md:pt-8"
    >
      <GalleryHeader repo={repo} branch={data?.branch ?? repo.branch} status={describeStatus()}>
        <GalleryShortcuts
          searchRef={searchRef}
          isViewerOpen={activeImageId !== null}
          onClearSelection={canClear ? () => changeSelection(selection.clear) : undefined}
        />
      </GalleryHeader>

      {error && !data ? (
        <RepoErrorState error={error} onRetry={() => void refetch()} />
      ) : (
        <div className="flex flex-1 gap-8">
          <FolderSidebar
            isPending={isPending}
            tree={folders}
            filters={filters}
            setFilters={updateFilters}
          />
          <div
            id="images"
            tabIndex={-1}
            className="flex min-w-0 flex-1 flex-col gap-4 outline-none"
          >
            <FilterBar
              searchRef={searchRef}
              disabled={isPending}
              filters={{ ...filters, backdrop }}
              onBackdropChange={changeBackdrop}
              searchValue={searchInput}
              onSearchChange={setSearchInput}
              setFilters={updateFilters}
              folderTree={folders}
              formats={formats}
              totalCount={folderCount}
            />
            {data?.truncated ? <TruncatedNotice /> : null}
            <MissingImageNotice
              imageId={activeImageId}
              images={data ? images : null}
              onDismiss={closeImage}
            />
            <div className="pt-2">
              <GalleryResults
                view={filters.view}
                openImageId={activeImageId}
                isPending={isPending}
                images={filteredImages}
                hasFilters={hasFilters}
                selectedIds={selection.selectedIds}
                onToggle={(id, isRange) => changeSelection(() => selection.toggle(id, isRange))}
                onClearFilters={clearFilters}
                onOpen={(imageId) => void handleOpen(imageId)}
              />
            </div>
            <SelectionBar
              count={selection.selectedImages.length}
              bytes={totalBytes(selection.selectedImages)}
              selectableCount={selection.isAllSelected ? null : filteredImages.length}
              status={zip.status}
              onSelectAll={() => changeSelection(selection.selectAllShown)}
              onClear={() => changeSelection(selection.clear)}
              onDownload={() => void handleDownload()}
              onCancel={zip.cancel}
            />
          </div>
        </div>
      )}

      <GalleryLightbox
        images={filteredImages}
        allImages={images}
        activeImageId={activeImageId}
        backdrop={backdrop}
        onBackdropChange={changeBackdrop}
        onClose={closeImage}
        onNavigate={showImage}
      />
    </div>
  );
}

interface GalleryResultsProps {
  view: GalleryView;
  openImageId: string | null;
  isPending: boolean;
  images: RepoImage[];
  hasFilters: boolean;
  selectedIds: ReadonlySet<string>;
  onToggle: (imageId: string, isRange: boolean) => void;
  onClearFilters: () => void;
  onOpen: (imageId: string) => void;
}

function GalleryResults({
  view,
  openImageId,
  isPending,
  images,
  hasFilters,
  selectedIds,
  onToggle,
  onClearFilters,
  onOpen,
}: GalleryResultsProps) {
  if (isPending) return <GridSkeleton view={view} />;
  if (images.length === 0) {
    return <EmptyState hasFilters={hasFilters} onClearFilters={onClearFilters} />;
  }
  return (
    <VirtualGrid
      view={view}
      openImageId={openImageId}
      images={images}
      selectedIds={selectedIds}
      onToggle={onToggle}
      onOpen={onOpen}
    />
  );
}
