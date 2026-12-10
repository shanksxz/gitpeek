import type { imageSortOptions, imageTypeFilters } from "@/features/gallery/lib/filter-parsers";

export interface RepoImage {
  id: string;
  path: string;
  name: string;
  folder: string;
  extension: string;
  size?: number;
  sha: string;
  rawUrl: string;
}

export type ImageTypeFilter = (typeof imageTypeFilters)[number];

export type ImageSort = (typeof imageSortOptions)[number];

export interface ImageFilterState {
  type: ImageTypeFilter;
  folder: string;
  search: string;
  sort: ImageSort;
}
