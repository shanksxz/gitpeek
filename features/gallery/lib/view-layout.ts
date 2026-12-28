import type { GalleryView } from "@/features/gallery/types";

const COL_GAP_PX = 16;
const ROW_GAP_PX = 24;
/** Caption under each tile: a 0.5rem margin plus two 1rem lines. */
const CAPTION_REM = 2.5;
const LIST_ROW_REM = 3.5;

const TILES = {
  small: { minPx: 120, minColumns: 3 },
  medium: { minPx: 190, minColumns: 2 },
  large: { minPx: 300, minColumns: 1 },
};

export interface ViewLayout {
  columns: number;
  columnGapPx: number;
  /** Distance from the top of one row to the top of the next. */
  rowPx: number;
}

export function getViewLayout(view: GalleryView, widthPx: number, remPx: number): ViewLayout {
  if (view === "list") return { columns: 1, columnGapPx: 0, rowPx: LIST_ROW_REM * remPx };

  const { minPx, minColumns } = TILES[view];
  const fitting = Math.floor((widthPx + COL_GAP_PX) / (minPx + COL_GAP_PX));
  const columns = Math.max(minColumns, fitting);
  const tilePx = (widthPx - (columns - 1) * COL_GAP_PX) / columns;

  return { columns, columnGapPx: COL_GAP_PX, rowPx: tilePx + CAPTION_REM * remPx + ROW_GAP_PX };
}

/**
 * Where to scroll, measured from the top of the results, so the image at `offsetPx` stays there
 * after the layout changes. Null while the first row is still in place.
 */
export function keepPlace(from: ViewLayout, to: ViewLayout, offsetPx: number): number | null {
  const imageIndex = Math.floor(offsetPx / from.rowPx) * from.columns;
  if (imageIndex <= 0) return null;
  return Math.floor(imageIndex / to.columns) * to.rowPx;
}
