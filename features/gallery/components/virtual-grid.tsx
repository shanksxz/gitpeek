"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

import { useReturnToImage } from "@/features/gallery/hooks/use-return-to-image";
import { remToPx } from "@/features/gallery/lib/rem-to-px";
import { getViewLayout, keepPlace } from "@/features/gallery/lib/view-layout";
import type { GalleryView, RepoImage } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

import { ImageCard } from "./image-card";
import { ImageRow } from "./image-row";

const OVERSCAN = 3;
/** Below the filter bar, which covers the top of the window once it sticks. */
const READING_LINE_REM = 8;

interface VirtualGridProps {
  view: GalleryView;
  openImageId: string | null;
  images: RepoImage[];
  selectedIds: ReadonlySet<string>;
  onOpen: (imageId: string) => void;
  onToggle: (imageId: string, isRange: boolean) => void;
}

export function VirtualGrid({
  view,
  openImageId,
  images,
  selectedIds,
  onOpen,
  onToggle,
}: VirtualGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [remPx] = useState(() => remToPx(1));
  const [{ width, top }, setBounds] = useState({ width: 0, top: 0 });

  const layout = getViewLayout(view, width, remPx);
  const { columns, columnGapPx, rowPx } = layout;
  const rowCount = width > 0 ? Math.ceil(images.length / columns) : 0;
  const shownRef = useRef({ view, layout });

  // The page itself scrolls, so rows are positioned relative to the window.
  const virtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => rowPx,
    overscan: OVERSCAN,
    scrollMargin: top,
  });

  useLayoutEffect(() => {
    const element = gridRef.current;
    if (!element) return;

    const updateBounds = () => {
      const rect = element.getBoundingClientRect();
      const next = { width: rect.width, top: Math.round(rect.top + window.scrollY) };
      setBounds((prev) => (prev.width === next.width && prev.top === next.top ? prev : next));
    };

    updateBounds();
    const observer = new ResizeObserver(updateBounds);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Row heights follow the view and tile width, so drop the cached ones when they change.
  useLayoutEffect(() => {
    virtualizer.measure();
  }, [rowPx, virtualizer]);

  // Switching views moves every image, so scroll back to the one that was being looked at.
  useLayoutEffect(() => {
    const shown = shownRef.current;
    shownRef.current = { view, layout };
    if (shown.view === view) return;

    const linePx = READING_LINE_REM * remPx;
    // The last known position: the browser may already have moved it to fit a shorter page.
    const offset = (virtualizer.scrollOffset ?? 0) + linePx - top;
    const place = keepPlace(shown.layout, layout, offset);
    if (place !== null) window.scrollTo({ top: top + place - linePx, behavior: "instant" });
  });

  useReturnToImage({
    gridRef,
    images,
    openImageId,
    columns,
    rowPx,
    topPx: top,
    coveredPx: READING_LINE_REM * remPx,
  });

  const Item = view === "list" ? ImageRow : ImageCard;

  return (
    <div ref={gridRef} className="relative" style={{ height: rowCount * rowPx }}>
      {virtualizer.getVirtualItems().map((row) => {
        const start = row.index * columns;

        return (
          <div
            key={row.key}
            className="absolute top-0 left-0 grid w-full"
            style={{
              columnGap: columnGapPx,
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            {images.slice(start, start + columns).map((image) => (
              <Item
                key={image.id}
                image={image}
                isSelected={selectedIds.has(image.id)}
                isSelecting={selectedIds.size > 0}
                onOpen={() => onOpen(image.id)}
                onToggle={(isRange) => onToggle(image.id, isRange)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

/** Match the column counts in view-layout.ts. */
const SKELETON_COLUMNS = {
  small: "grid-cols-3 sm:grid-cols-[repeat(auto-fill,minmax(120px,1fr))]",
  medium: "grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]",
  large: "grid-cols-1 sm:grid-cols-[repeat(auto-fill,minmax(300px,1fr))]",
};

export function GridSkeleton({ view }: { view: GalleryView }) {
  if (view === "list") {
    return (
      <div aria-hidden="true">
        {Array.from({ length: 12 }, (_, index) => (
          <div key={index} className="flex h-14 items-center gap-3 px-2 motion-safe:animate-pulse">
            <div className="size-10 shrink-0 rounded-sm bg-muted" />
            <div className="flex-1">
              <div className="h-3 w-1/3 rounded-sm bg-muted" />
              <div className="mt-2 h-3 w-1/2 rounded-sm bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={cn("grid gap-x-4 gap-y-6", SKELETON_COLUMNS[view])}>
      {Array.from({ length: 18 }, (_, index) => (
        <div key={index} className="motion-safe:animate-pulse">
          <div className="aspect-square rounded-md bg-muted" />
          <div className="mt-2 h-3 w-3/4 rounded-sm bg-muted" />
          <div className="mt-2 h-3 w-1/3 rounded-sm bg-muted" />
        </div>
      ))}
    </div>
  );
}
