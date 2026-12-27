import { useMemo } from "react";

import { imageTypeFilters } from "@/features/gallery/lib/filter-parsers";
import type {
  FormatCount,
  ImageFilterState,
  ImageTypeFilter,
  RepoImage,
} from "@/features/gallery/types";

function extensionMatchesFilter(filter: ImageTypeFilter, extension: string): boolean {
  if (filter === "all") return true;
  if (filter === "jpg") return extension === "jpg" || extension === "jpeg";
  return extension === filter;
}

function sortImages(images: RepoImage[], sort: ImageFilterState["sort"]): RepoImage[] {
  const next = [...images];
  switch (sort) {
    case "path":
      next.sort((a, b) => a.path.localeCompare(b.path));
      break;
    case "name":
      next.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "size-desc":
      next.sort((a, b) => (b.size ?? 0) - (a.size ?? 0));
      break;
    case "size-asc":
      next.sort((a, b) => (a.size ?? 0) - (b.size ?? 0));
      break;
    default:
      break;
  }
  return next;
}

/** Formats that exist in the repo. JPEG is counted under JPG, which already matches both. */
function countFormats(images: RepoImage[]): FormatCount[] {
  const counts = new Map<string, number>();
  for (const { extension } of images) {
    const format = extension === "jpeg" ? "jpg" : extension;
    counts.set(format, (counts.get(format) ?? 0) + 1);
  }
  return imageTypeFilters.flatMap((type) => {
    const count = counts.get(type);
    return count ? [{ type, count }] : [];
  });
}

export function useImageFilter(images: RepoImage[], filters: Omit<ImageFilterState, "backdrop">) {
  const { folder, search, sort, type } = filters;

  const formats = useMemo(() => countFormats(images), [images]);
  const folders = useMemo(
    () => Array.from(new Set(images.map((image) => image.folder))).sort(),
    [images],
  );

  const filteredImages = useMemo(() => {
    const q = search.trim().toLowerCase();

    let filtered: RepoImage[] = [];

    for (const img of images) {
      if (type !== "all" && !extensionMatchesFilter(type, img.extension)) continue;
      if (folder !== "all" && img.folder !== folder) continue;
      if (q && !img.name.toLowerCase().includes(q) && !img.path.toLowerCase().includes(q)) continue;

      filtered.push(img);
    }

    return sortImages(filtered, sort);
  }, [folder, images, search, sort, type]);

  return { filteredImages, folders, formats };
}
