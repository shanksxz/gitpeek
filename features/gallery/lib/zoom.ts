export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

/** How the image is placed: 1 is fitted to the stage, and x and y move it from the center. */
export interface ZoomView extends Point {
  scale: number;
}

export interface StageSizes {
  stage: Size;
  /** The image as shown before zooming. */
  shown: Size;
  /** The image's real size, or null when it has none. */
  natural: Size | null;
}

export const FITTED: ZoomView = { scale: 1, x: 0, y: 0 };

const MIN_MAX_SCALE = 8;

/** Size of an image inside a box. Raster images are never enlarged to fill it. */
export function fitInside(natural: Size | null, box: Size, canEnlarge: boolean): Size {
  if (!natural) return box;
  const ratio = Math.min(box.width / natural.width, box.height / natural.height);
  const scale = canEnlarge ? ratio : Math.min(1, ratio);
  return { width: natural.width * scale, height: natural.height * scale };
}

/** Small icons can be zoomed further, until they fill the stage. */
export function getMaxScale({ stage, shown }: StageSizes): number {
  return Math.max(MIN_MAX_SCALE, Math.min(stage.width / shown.width, stage.height / shown.height));
}

function clamp(value: number, limit: number): number {
  return Math.min(limit, Math.max(-limit, value));
}

/** Keeps the zoom in range and the image on the stage. */
export function keepOnStage(view: ZoomView, sizes: StageSizes): ZoomView {
  const scale = Math.min(getMaxScale(sizes), Math.max(1, view.scale));
  const { stage, shown } = sizes;
  return {
    scale,
    x: clamp(view.x, Math.max(0, (shown.width * scale - stage.width) / 2)),
    y: clamp(view.y, Math.max(0, (shown.height * scale - stage.height) / 2)),
  };
}

/**
 * Zooms so that whatever was under `from` ends up under `to`. Both are measured from the center of
 * the stage. They differ when two fingers move while pinching.
 */
export function zoomAt(
  view: ZoomView,
  sizes: StageSizes,
  factor: number,
  from: Point = { x: 0, y: 0 },
  to: Point = from,
): ZoomView {
  const scale = Math.min(getMaxScale(sizes), Math.max(1, view.scale * factor));
  const ratio = scale / view.scale;
  return keepOnStage(
    { scale, x: to.x - (from.x - view.x) * ratio, y: to.y - (from.y - view.y) * ratio },
    sizes,
  );
}
