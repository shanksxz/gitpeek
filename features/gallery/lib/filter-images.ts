import { imageTypeFilters } from "@/features/gallery/lib/filter-parsers";
import type {
  FormatCount,
  ImageFilterState,
  ImageTypeFilter,
  RepoImage,
} from "@/features/gallery/types";

export type ImageFilters = Omit<ImageFilterState, "backdrop" | "view">;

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

/**
 * Formats that exist in the images. JPEG is counted under JPG, which already matches both.
 * The active format is always listed, even at zero, so it can be seen and changed.
 */
export function countFormats(images: RepoImage[], active: ImageTypeFilter = "all"): FormatCount[] {
  const counts = new Map<string, number>();
  for (const { extension } of images) {
    const format = extension === "jpeg" ? "jpg" : extension;
    counts.set(format, (counts.get(format) ?? 0) + 1);
  }
  return imageTypeFilters.flatMap((type) => {
    const count = counts.get(type);
    if (count) return [{ type, count }];
    if (type === "all" || type !== active) return [];
    return [
      { type, count: images.filter((i) => extensionMatchesFilter(type, i.extension)).length },
    ];
  });
}

export function isInFolder(image: RepoImage, folder: string, subfolders: boolean): boolean {
  if (folder === "all" || image.folder === folder) return true;
  return subfolders && image.folder.startsWith(`${folder}/`);
}

export function filterImages(
  images: RepoImage[],
  { folder, search, sort, subfolders, type }: ImageFilters,
): RepoImage[] {
  const query = search.trim().toLowerCase();

  const filtered = images.filter(
    (image) =>
      extensionMatchesFilter(type, image.extension) &&
      isInFolder(image, folder, subfolders) &&
      // The path ends with the file name, so this covers both.
      image.path.toLowerCase().includes(query),
  );

  return sortImages(filtered, sort);
}
