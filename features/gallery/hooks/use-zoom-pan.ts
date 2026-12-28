import { type PointerEvent, useEffect, useEffectEvent, useRef, useState } from "react";

import {
  FITTED,
  type Point,
  type StageSizes,
  keepOnStage,
  zoomAt,
} from "@/features/gallery/lib/zoom";

const DOUBLE_CLICK_SCALE = 2.5;
const WHEEL_SPEED = 0.002;
/** Browsers report a touchpad pinch as Ctrl and a wheel, in much smaller steps. */
const PINCH_WHEEL_SPEED = 0.01;
const WHEEL_LINE_PX = 16;
const SWIPE_PX = 60;

interface UseZoomPanOptions {
  /** Null until the image has loaded. */
  sizes: StageSizes | null;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
}

/** Zoom with the wheel, a pinch or a double-click, drag to move, and swipe while fitted. */
export function useZoomPan({ sizes, onSwipeLeft, onSwipeRight }: UseZoomPanOptions) {
  const stageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const swipeStartRef = useRef<Point | null>(null);
  const [stored, setView] = useState(FITTED);
  const [swipe, setSwipe] = useState(0);
  // The stage can shrink after the image was moved, for example when a phone is turned.
  const view = sizes ? keepOnStage(stored, sizes) : FITTED;
  const isZoomed = view.scale > 1;

  const zoomBy = (factor: number, from?: Point, to?: Point) => {
    if (sizes) setView((previous) => zoomAt(keepOnStage(previous, sizes), sizes, factor, from, to));
  };

  const fromCenter = ({ clientX, clientY }: { clientX: number; clientY: number }): Point => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 };
  };

  const handleWheel = useEffectEvent((event: WheelEvent) => {
    event.preventDefault();
    const deltaPx = event.deltaMode === 1 ? event.deltaY * WHEEL_LINE_PX : event.deltaY;
    const speed = event.ctrlKey ? PINCH_WHEEL_SPEED : WHEEL_SPEED;
    zoomBy(Math.exp(-deltaPx * speed), fromCenter(event));
  });

  // React's own wheel listener cannot stop the browser from zooming the whole page.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const listener = (event: WheelEvent) => handleWheel(event);
    stage.addEventListener("wheel", listener, { passive: false });
    return () => stage.removeEventListener("wheel", listener);
  }, []);

  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = fromCenter(event);
    pointersRef.current.set(event.pointerId, point);
    const canSwipe = event.pointerType === "touch" && !isZoomed && pointersRef.current.size === 1;
    swipeStartRef.current = canSwipe ? point : null;
    setSwipe(0);
  };

  const onPointerMove = (event: PointerEvent) => {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const point = fromCenter(event);
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    pointers.set(event.pointerId, point);

    if (other) {
      const distance = Math.hypot(previous.x - other.x, previous.y - other.y);
      if (distance === 0) return;
      zoomBy(
        Math.hypot(point.x - other.x, point.y - other.y) / distance,
        { x: (previous.x + other.x) / 2, y: (previous.y + other.y) / 2 },
        { x: (point.x + other.x) / 2, y: (point.y + other.y) / 2 },
      );
    } else if (swipeStartRef.current) {
      setSwipe(point.x - swipeStartRef.current.x);
    } else {
      zoomBy(1, previous, point);
    }
  };

  const endPointer = (event: PointerEvent, isCancelled: boolean) => {
    if (!pointersRef.current.delete(event.pointerId)) return;
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setSwipe(0);
    if (!start || isCancelled) return;

    const end = fromCenter(event);
    const distance = end.x - start.x;
    if (Math.abs(distance) < SWIPE_PX || Math.abs(distance) < Math.abs(end.y - start.y)) return;
    if (distance < 0) onSwipeLeft?.();
    else onSwipeRight?.();
  };

  return {
    view,
    swipe,
    isZoomed,
    zoomBy,
    reset: () => setView(FITTED),
    stageProps: {
      ref: stageRef,
      onPointerDown,
      onPointerMove,
      onPointerUp: (event: PointerEvent) => endPointer(event, false),
      onPointerCancel: (event: PointerEvent) => endPointer(event, true),
      onDoubleClick: (event: { clientX: number; clientY: number }) => {
        if (isZoomed) setView(FITTED);
        else zoomBy(DOUBLE_CLICK_SCALE, fromCenter(event));
      },
    },
  };
}
