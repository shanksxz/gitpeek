export interface Selection {
  ids: ReadonlySet<string>;
  /** The last clicked id, where a Shift-click range starts. */
  anchorId: string | null;
}

export const EMPTY_SELECTION: Selection = { ids: new Set(), anchorId: null };

export function toggleSelected(selection: Selection, id: string): Selection {
  const ids = new Set(selection.ids);
  if (!ids.delete(id)) ids.add(id);
  return { ids, anchorId: id };
}

/**
 * Selects everything from the anchor to `id`, both included, in the order shown. Without an anchor
 * among the shown images, it only toggles `id`.
 */
export function selectRange(selection: Selection, id: string, shownIds: string[]): Selection {
  const anchorIndex = selection.anchorId === null ? -1 : shownIds.indexOf(selection.anchorId);
  const targetIndex = shownIds.indexOf(id);
  if (anchorIndex === -1 || targetIndex === -1) return toggleSelected(selection, id);

  const start = Math.min(anchorIndex, targetIndex);
  const end = Math.max(anchorIndex, targetIndex);
  return {
    ids: new Set([...selection.ids, ...shownIds.slice(start, end + 1)]),
    anchorId: id,
  };
}

export function selectAll(selection: Selection, ids: string[]): Selection {
  return { ...selection, ids: new Set([...selection.ids, ...ids]) };
}
