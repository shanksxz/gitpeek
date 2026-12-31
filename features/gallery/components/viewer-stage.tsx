import { useEffect, useRef, useState } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { Loader2, Minus, Plus } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { useZoomPan } from "@/features/gallery/hooks/use-zoom-pan";
import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { type Size, type StageSizes, fitInside, getMaxScale } from "@/features/gallery/lib/zoom";
import type { Backdrop, RepoImage } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

const ZOOM_STEP = 1.5;

interface ViewerStageProps {
  image: RepoImage;
  backdrop: Backdrop;
  onNaturalSize: (size: Size) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

/** Shows one image. Give it a key per image, so each one starts fitted. */
export function ViewerStage({
  image,
  backdrop,
  onNaturalSize,
  onPrevious,
  onNext,
}: ViewerStageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [natural, setNatural] = useState<Size | null>(null);
  const [frameRef, frame] = useFrameSizes();

  const isVector = image.extension === "svg";
  const sizes: StageSizes | null =
    status === "ready" && frame
      ? { stage: frame.stage, shown: fitInside(natural, frame.box, isVector), natural }
      : null;
  const { view, swipe, isZoomed, zoomBy, reset, stageProps } = useZoomPan({
    sizes,
    onSwipeLeft: onNext,
    onSwipeRight: onPrevious,
  });

  useHotkeys([
    { hotkey: "=", callback: () => zoomBy(ZOOM_STEP) },
    { hotkey: "+", callback: () => zoomBy(ZOOM_STEP) },
    { hotkey: "-", callback: () => zoomBy(1 / ZOOM_STEP) },
    { hotkey: "0", callback: reset },
  ]);

  // Vector images have no real size to compare with, so 100% is the fitted size.
  const realScale = sizes && natural && !isVector ? sizes.shown.width / natural.width : 1;

  return (
    <div
      data-backdrop={backdrop}
      className="relative min-h-0 flex-1 overflow-hidden bg-(--backdrop)"
    >
      {status === "error" ? (
        <p className="flex h-full items-center justify-center bg-muted text-muted-foreground">
          This image couldn’t be loaded
        </p>
      ) : (
        <div
          {...stageProps}
          className={cn(
            "absolute inset-0 touch-none select-none",
            isZoomed && "cursor-grab active:cursor-grabbing",
          )}
        >
          <div
            ref={frameRef}
            className="absolute inset-4 md:inset-10"
            style={{
              transform: `translate(${view.x + swipe}px, ${view.y}px) scale(${view.scale})`,
            }}
          >
            <Image
              src={image.rawUrl}
              alt={image.name}
              fill
              sizes="100vw"
              loading="eager"
              draggable={false}
              className={imageFitClass(image.extension)}
              onLoad={({ currentTarget: { naturalWidth: width, naturalHeight: height } }) => {
                setStatus("ready");
                if (width === 0 || height === 0) return;
                setNatural({ width, height });
                onNaturalSize({ width, height });
              }}
              onError={() => setStatus("error")}
            />
          </div>
        </div>
      )}
      {status === "loading" ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-background p-3">
            <Loader2 className="size-5 animate-spin" aria-label="Loading image" />
          </div>
        </div>
      ) : null}
      {sizes ? (
        <div
          role="group"
          aria-label="Zoom"
          className="absolute right-3 bottom-3 flex items-center rounded-md border bg-background p-0.5"
        >
          <Button
            variant="ghost"
            size="icon"
            aria-label="Zoom out"
            aria-disabled={!isZoomed}
            onClick={() => zoomBy(1 / ZOOM_STEP)}
          >
            <Minus aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            title="Reset zoom"
            className="h-8 min-w-14 px-1 text-xs tabular-nums"
            onClick={reset}
          >
            {Math.round(view.scale * realScale * 100)}%<span className="sr-only">, reset zoom</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Zoom in"
            aria-disabled={view.scale >= getMaxScale(sizes)}
            onClick={() => zoomBy(ZOOM_STEP)}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/** Measures the box the image is fitted in, and the stage around it. */
function useFrameSizes() {
  const ref = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState<{ box: Size; stage: Size } | null>(null);

  useEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;

    // Sizes from offsetWidth leave out the zoom, which is only a transform.
    const observer = new ResizeObserver(() =>
      setFrame({
        box: { width: element.offsetWidth, height: element.offsetHeight },
        stage: { width: parent.offsetWidth, height: parent.offsetHeight },
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, frame] as const;
}
