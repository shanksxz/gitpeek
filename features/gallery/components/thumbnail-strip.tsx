import { useEffect, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import Image from "next/image";

import { imageFitClass } from "@/features/gallery/lib/image-fit";
import type { Backdrop, RepoImage } from "@/features/gallery/types";

const THUMB_PX = 56;
const GAP_PX = 8;

interface ThumbnailStripProps {
  images: RepoImage[];
  activeIndex: number;
  backdrop: Backdrop;
  onNavigate: (imageId: string) => void;
}

/** The images around the open one. Hidden on small screens, where the image needs the room. */
export function ThumbnailStrip({ images, activeIndex, backdrop, onNavigate }: ThumbnailStripProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    horizontal: true,
    count: images.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => THUMB_PX,
    gap: GAP_PX,
    paddingStart: GAP_PX,
    paddingEnd: GAP_PX,
    overscan: 4,
  });

  useEffect(() => {
    virtualizer.scrollToIndex(activeIndex, { align: "center" });
  }, [activeIndex, virtualizer]);

  return (
    <div
      ref={scrollRef}
      role="group"
      aria-label="Images"
      data-backdrop={backdrop}
      onWheel={(event) => {
        // A plain mouse wheel only scrolls up and down, so turn that into sideways.
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.currentTarget.scrollLeft += event.deltaY;
        }
      }}
      className="hidden shrink-0 overflow-x-auto border-t py-2 [scrollbar-width:none] md:[@media(min-height:600px)]:block"
    >
      <div className="relative mx-auto h-14" style={{ width: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map(({ index, start }) => {
          const image = images[index];
          if (!image) return null;
          const isActive = index === activeIndex;

          return (
            <button
              key={image.id}
              type="button"
              title={image.path}
              aria-label={image.name}
              aria-current={isActive ? "true" : undefined}
              // One stop for the Tab key. The arrow keys already move between images.
              tabIndex={isActive ? 0 : -1}
              onClick={() => onNavigate(image.id)}
              className="absolute top-0 left-0 size-14 cursor-pointer overflow-hidden rounded-sm bg-(--backdrop) opacity-60 outline-2 outline-offset-2 outline-transparent hover:opacity-100 focus-visible:outline-ring aria-[current=true]:opacity-100 aria-[current=true]:outline-foreground"
              style={{ transform: `translateX(${start}px)` }}
            >
              <span className="absolute inset-[8%]">
                <Image
                  src={image.rawUrl}
                  alt=""
                  fill
                  sizes="56px"
                  className={imageFitClass(image.extension)}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
