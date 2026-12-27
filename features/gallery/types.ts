import type {
  backdropOptions,
  imageSortOptions,
  imageTypeFilters,
} from "@/features/gallery/lib/filter-parsers";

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

export type Backdrop = (typeof backdropOptions)[number];

export interface FormatCount {
  type: ImageTypeFilter;
  count: number;
}

export interface ImageFilterState {
  type: ImageTypeFilter;
  folder: string;
  /** Whether a chosen folder also shows images from the folders inside it. */
  subfolders: boolean;
  search: string;
  sort: ImageSort;
  backdrop: Backdrop;
}
