import { useMemo } from "react";

import {
  countFormats,
  filterImages,
  isInFolder,
  type ImageFilters,
} from "@/features/gallery/lib/filter-images";
import { buildFolderTree } from "@/features/gallery/lib/folder-tree";
import type { RepoImage } from "@/features/gallery/types";

export function useImageFilter(images: RepoImage[], filters: ImageFilters) {
  const { folder, search, sort, subfolders, type } = filters;

  const folderImages = useMemo(
    () => images.filter((image) => isInFolder(image, folder, subfolders)),
    [folder, images, subfolders],
  );
  const formats = useMemo(() => countFormats(folderImages, type), [folderImages, type]);
  const folderTree = useMemo(() => buildFolderTree(images), [images]);
  const filteredImages = useMemo(
    () => filterImages(images, { folder, search, sort, subfolders, type }),
    [folder, images, search, sort, subfolders, type],
  );

  return { filteredImages, folderCount: folderImages.length, folderTree, formats };
}
