import { useCallback, useEffect, useRef, type RefObject } from "react";

import type { RepoImage } from "@/features/gallery/types";

interface UseReturnToImageOptions {
  gridRef: RefObject<HTMLElement | null>;
  images: RepoImage[];
  openImageId: string | null;
  columns: number;
  rowPx: number;
  /** Distance from the top of the page to the first row. */
  topPx: number;
  /** How much of the window the filter bar covers. */
  coveredPx: number;
}

/** When the viewer closes, moves the focus to the image it was on, scrolling there if needed. */
export function useReturnToImage({
  gridRef,
  images,
  openImageId,
  columns,
  rowPx,
  topPx,
  coveredPx,
}: UseReturnToImageOptions) {
  const lastOpenIdRef = useRef(openImageId);
  const waitingIdRef = useRef<string | null>(null);

  const focusWaiting = useCallback(() => {
    if (waitingIdRef.current === null) return;
    const selector = `[data-image-id="${CSS.escape(waitingIdRef.current)}"]`;
    const element = gridRef.current?.querySelector<HTMLElement>(selector);
    if (!element) return;
    waitingIdRef.current = null;
    element.focus({ preventScroll: true });
  }, [gridRef]);

  useEffect(() => {
    const closedId = openImageId === null ? lastOpenIdRef.current : null;
    lastOpenIdRef.current = openImageId;
    if (closedId === null) return;

    const index = images.findIndex((image) => image.id === closedId);
    if (index === -1) return;

    // Closing goes back in the browser history, and the browser then restores the old scroll
    // position. Scrolling has to wait for that.
    requestAnimationFrame(() => {
      const rowTop = topPx + Math.floor(index / columns) * rowPx - window.scrollY;
      const isInView = rowTop + rowPx > coveredPx && rowTop < window.innerHeight;
      if (!isInView) {
        const centered = window.scrollY + rowTop - (window.innerHeight - rowPx) / 2;
        window.scrollTo({ top: centered, behavior: "instant" });
      }
      waitingIdRef.current = closedId;
      focusWaiting();
    });
  }, [openImageId, images, columns, rowPx, topPx, coveredPx, focusWaiting]);

  // Only rows near the window are rendered, so the image may appear a render or two later.
  useEffect(focusWaiting);
}
