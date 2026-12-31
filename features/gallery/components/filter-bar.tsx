"use client";

import type { RefObject } from "react";
import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isImageSort } from "@/features/gallery/lib/filter-parsers";
import type { FolderTree } from "@/features/gallery/lib/folder-tree";
import type {
  Backdrop,
  FormatCount,
  ImageFilterState,
  ImageSort,
  ImageTypeFilter,
} from "@/features/gallery/types";
import { cn } from "@/lib/utils";

import { BackdropToggle } from "./backdrop-toggle";
import { FolderPanel } from "./folder-panel";
import { ViewSelect } from "./view-select";

const SORT_OPTIONS: Array<{ value: ImageSort; label: string }> = [
  { value: "path", label: "Sort by path" },
  { value: "name", label: "Sort by name" },
  { value: "size-desc", label: "Largest first" },
  { value: "size-asc", label: "Smallest first" },
];

const selectTriggerClass = "w-full min-w-0 text-sm data-[size=default]:h-9 md:w-44";

interface FilterBarProps {
  searchRef: RefObject<HTMLInputElement | null>;
  disabled: boolean;
  filters: ImageFilterState;
  searchValue: string;
  onSearchChange: (search: string) => void;
  setFilters: (update: Partial<ImageFilterState>) => void;
  onBackdropChange: (backdrop: Backdrop) => void;
  /** Left out when there are no folders to choose between. */
  folderTree: FolderTree | null;
  formats: FormatCount[];
  /** Images of any format in the chosen folder. */
  totalCount: number;
}

export function FilterBar({
  searchRef,
  disabled,
  filters,
  searchValue,
  onSearchChange,
  setFilters,
  onBackdropChange,
  folderTree,
  formats,
  totalCount,
}: FilterBarProps) {
  return (
    <section
      aria-label="Filters"
      className="z-10 -mx-4 grid grid-cols-1 gap-3 border-b border-border bg-background px-4 py-3 md:sticky md:top-0 md:mx-0 md:cover-outlines md:px-0"
    >
      <div className="grid grid-cols-2 gap-2 md:flex">
        <div className="col-span-2 flex min-w-0 gap-2 md:flex-1">
          <label className="relative block min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={searchRef}
              type="search"
              aria-keyshortcuts="/"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by name or path"
              aria-label="Search images"
              disabled={disabled}
              className="peer h-9 pl-9 text-base md:text-sm"
            />
            {searchValue ? null : (
              <Kbd
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 right-1.5 peer-focus:hidden pointer-coarse:hidden"
              >
                /
              </Kbd>
            )}
          </label>
          <ViewSelect
            value={filters.view}
            onChange={(view) => setFilters({ view })}
            disabled={disabled}
          />
        </div>
        {folderTree ? (
          <FolderPanel tree={folderTree} filters={filters} setFilters={setFilters} />
        ) : null}
        <Select
          value={filters.sort}
          onValueChange={(sort) => {
            if (isImageSort(sort)) setFilters({ sort });
          }}
          disabled={disabled}
        >
          <SelectTrigger
            aria-label="Sort images"
            className={cn(selectTriggerClass, !folderTree && "max-md:col-span-2")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            <SelectGroup>
              {SORT_OPTIONS.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="flex min-h-10 items-center gap-4">
        <FormatTabs
          formats={formats}
          active={filters.type}
          totalCount={totalCount}
          onChange={(type) => setFilters({ type })}
        />
        <BackdropToggle value={filters.backdrop} onChange={onBackdropChange} className="ml-auto" />
      </div>
    </section>
  );
}

interface FormatTabsProps {
  formats: FormatCount[];
  active: ImageTypeFilter;
  totalCount: number;
  onChange: (type: ImageTypeFilter) => void;
}

function FormatTabs({ formats, active, totalCount, onChange }: FormatTabsProps) {
  // With a single format there is nothing to choose, unless a shared link already filters by type.
  if (formats.length < 2 && active === "all") return null;

  const options: FormatCount[] = [{ type: "all", count: totalCount }, ...formats];

  return (
    <div
      role="group"
      aria-label="Filter by format"
      className="-ml-1 flex min-w-0 gap-1 overflow-x-auto p-1 [scrollbar-width:none]"
    >
      {options.map(({ type, count }) => (
        <button
          key={type}
          type="button"
          aria-pressed={type === active}
          onClick={() => onChange(type)}
          className="h-8 shrink-0 cursor-pointer rounded-md px-2.5 text-sm whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-secondary aria-pressed:text-foreground"
        >
          {type === "all" ? "All" : type.toUpperCase()}{" "}
          <span className="tabular-nums opacity-70">{count.toLocaleString("en")}</span>
        </button>
      ))}
    </div>
  );
}
