"use client";

import { useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ChevronRight } from "lucide-react";

import {
  getFolderChain,
  listFolderRows,
  type FolderRow,
  type FolderTree,
} from "@/features/gallery/lib/folder-tree";
import { remToPx } from "@/features/gallery/lib/rem-to-px";
import type { ImageFilterState } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

const INDENT_PX = 14;

export interface FolderBrowserProps {
  tree: FolderTree;
  filters: Pick<ImageFilterState, "folder" | "subfolders">;
  setFilters: (update: Partial<ImageFilterState>) => void;
  /** Taller rows are easier to tap. */
  rowRem?: number;
  /** Called after a folder is chosen, not when one is only expanded. */
  onChoose?: () => void;
}

export function FolderBrowser({
  tree,
  filters,
  setFilters,
  rowRem = 2,
  onChoose,
}: FolderBrowserProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [rowPx] = useState(() => remToPx(rowRem));
  const hasSubfolders = tree.roots.some((root) => root.children.length > 0);
  // Start with the chosen folder in view. A lone top folder is opened, since it says little closed.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
    const [firstRoot, ...otherRoots] = tree.roots;
    const loneRoot = firstRoot && otherRoots.length === 0 ? [firstRoot.path] : [];
    return new Set([...loneRoot, ...getFolderChain(filters.folder)]);
  });
  const rows = useMemo(
    () => listFolderRows(tree, expanded, filters.subfolders),
    [tree, expanded, filters.subfolders],
  );

  // Some repos have thousands of folders side by side, so only the rows in view are rendered.
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowPx,
    overscan: 8,
    initialOffset: () =>
      Math.max(0, rows.findIndex((row) => row.folder === filters.folder) - 4) * rowPx,
  });

  const setFolderExpanded = (folder: string, isExpanded: boolean) => {
    setExpanded((previous) => {
      const next = new Set(previous);
      if (isExpanded) next.add(folder);
      else next.delete(folder);
      return next;
    });
  };

  return (
    <>
      {hasSubfolders ? (
        <label className="flex shrink-0 cursor-pointer items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={filters.subfolders}
            onChange={(event) => setFilters({ subfolders: event.target.checked })}
            className="size-4 cursor-pointer accent-primary"
          />
          Include subfolders
        </label>
      ) : null}
      <div
        ref={scrollRef}
        className="scrollbar-quiet min-h-0 overflow-y-auto overscroll-contain pr-3"
      >
        <ul className="relative" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map(({ index, start }) => {
            const row = rows[index];
            if (!row) return null;

            return (
              <li
                key={row.folder}
                className="absolute top-0 left-0 w-full"
                style={{ height: rowPx, transform: `translateY(${start}px)` }}
              >
                <FolderRowButtons
                  row={row}
                  hasArrows={hasSubfolders}
                  isActive={row.folder === filters.folder}
                  onToggle={() => setFolderExpanded(row.folder, !row.isExpanded)}
                  onChoose={() => {
                    setFilters({ folder: row.folder });
                    setFolderExpanded(row.folder, true);
                    onChoose?.();
                  }}
                />
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

interface FolderRowButtonsProps {
  row: FolderRow;
  /** Whether to leave room for arrows, so names line up. */
  hasArrows: boolean;
  isActive: boolean;
  onToggle: () => void;
  onChoose: () => void;
}

function FolderRowButtons({ row, hasArrows, isActive, onToggle, onChoose }: FolderRowButtonsProps) {
  const { folder, name, depth, count, canExpand, isExpanded } = row;

  return (
    <div
      className={cn(
        "flex h-full items-center rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground",
        isActive && "bg-secondary text-foreground",
      )}
      style={{ paddingLeft: depth * INDENT_PX }}
    >
      {canExpand ? (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-label={`Subfolders of ${name}`}
          onClick={onToggle}
          className="flex h-full w-6 shrink-0 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          <ChevronRight
            aria-hidden="true"
            className={cn("size-3.5 transition-transform", isExpanded && "rotate-90")}
          />
        </button>
      ) : (
        <span className={cn("shrink-0", hasArrows ? "w-6" : "w-2")} />
      )}
      <button
        type="button"
        aria-current={isActive ? "true" : undefined}
        title={folder === "all" || folder === "/" ? undefined : folder}
        onClick={onChoose}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="truncate">{name}</span>
        <span className="ml-auto text-xs tabular-nums opacity-80">
          {count.toLocaleString("en")}
        </span>
      </button>
    </div>
  );
}

export function FolderBrowserSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4 px-2 py-3 motion-safe:animate-pulse">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="h-3 w-3/4 rounded-sm bg-muted even:w-1/2" />
      ))}
    </div>
  );
}
