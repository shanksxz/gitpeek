import { useMemo, useState } from "react";

import {
  EMPTY_SELECTION,
  selectAll,
  selectRange,
  toggleSelected,
} from "@/features/gallery/lib/selection";
import type { RepoImage } from "@/features/gallery/types";

/** Images picked for download. They stay picked when a filter hides them. */
export function useImageSelection(images: RepoImage[], shownImages: RepoImage[]) {
  const [selection, setSelection] = useState(EMPTY_SELECTION);
  const { ids } = selection;

  const selectedImages = useMemo(
    () => (ids.size === 0 ? [] : images.filter((image) => ids.has(image.id))),
    [ids, images],
  );
  const shownIds = () => shownImages.map((image) => image.id);

  return {
    selectedIds: ids,
    selectedImages,
    isAllSelected: ids.size >= shownImages.length && shownImages.every(({ id }) => ids.has(id)),
    toggle: (id: string, isRange: boolean) =>
      setSelection((current) =>
        isRange ? selectRange(current, id, shownIds()) : toggleSelected(current, id),
      ),
    selectAllShown: () => setSelection((current) => selectAll(current, shownIds())),
    clear: () => setSelection(EMPTY_SELECTION),
    /** Leaves only these selected, unless the selection has changed since it was read. */
    narrowTo: (remaining: RepoImage[]) =>
      setSelection((current) =>
        current.ids === ids
          ? { ids: new Set(remaining.map((image) => image.id)), anchorId: null }
          : current,
      ),
  };
}
