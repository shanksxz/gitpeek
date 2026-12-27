"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useWindowVirtualizer } from "@tanstack/react-virtual";

import { remToPx } from "@/features/gallery/lib/rem-to-px";
import type { RepoImage } from "@/features/gallery/types";

import { ImageCard } from "./image-card";

const COL_GAP_PX = 16;
const ROW_GAP_PX = 24;
const MIN_TILE_PX = 190;
/** Caption under each tile: a 0.5rem margin plus two 1rem lines. */
const CAPTION_REM = 2.5;
const OVERSCAN = 3;

function columnCountForWidth(width: number): number {
  return Math.max(2, Math.floor((width + COL_GAP_PX) / (MIN_TILE_PX + COL_GAP_PX)));
}

interface VirtualGridProps {
  images: RepoImage[];
  onOpen: (imageId: string) => void;
}

export function VirtualGrid({ images, onOpen }: VirtualGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [captionPx] = useState(() => remToPx(CAPTION_REM));
  const [{ width, top }, setLayout] = useState({ width: 0, top: 0 });

  const columnCount = columnCountForWidth(width);
  const tilePx = (width - (columnCount - 1) * COL_GAP_PX) / columnCount;
  const rowPx = tilePx + captionPx + ROW_GAP_PX;

  // The page itself scrolls, so rows are positioned relative to the window.
  const virtualizer = useWindowVirtualizer({
    count: width > 0 ? Math.ceil(images.length / columnCount) : 0,
    estimateSize: () => rowPx,
    overscan: OVERSCAN,
    scrollMargin: top,
  });

  useLayoutEffect(() => {
    const element = gridRef.current;
    if (!element) return;

    const updateLayout = () => {
      const rect = element.getBoundingClientRect();
      const next = { width: rect.width, top: Math.round(rect.top + window.scrollY) };
      setLayout((prev) => (prev.width === next.width && prev.top === next.top ? prev : next));
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Row heights follow the tile width, so drop the cached ones when it changes.
  useLayoutEffect(() => {
    virtualizer.measure();
  }, [rowPx, virtualizer]);

  return (
    <div ref={gridRef} className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualizer.getVirtualItems().map((row) => {
        const start = row.index * columnCount;

        return (
          <div
            key={row.key}
            className="absolute top-0 left-0 grid w-full"
            style={{
              columnGap: COL_GAP_PX,
              gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
              transform: `translateY(${row.start - virtualizer.options.scrollMargin}px)`,
            }}
          >
            {images.slice(start, start + columnCount).map((image) => (
              <ImageCard key={image.id} image={image} onOpen={() => onOpen(image.id)} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]"
    >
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
