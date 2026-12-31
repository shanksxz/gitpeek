"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import { cn } from "@/lib/utils";

import type { ImageItemProps } from "./image-card";
import { SelectCheckbox } from "./select-checkbox";

/** One line of the list view. Its height is LIST_ROW_REM in view-layout.ts. */
export function ImageRow({ image, isSelected, isSelecting, onOpen, onToggle }: ImageItemProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div
      className={cn(
        "flex min-w-0 items-center rounded-md hover:bg-secondary",
        isSelected && "bg-secondary",
      )}
    >
      <SelectCheckbox name={image.name} checked={isSelected} onToggle={onToggle} />
      <button
        type="button"
        data-image-id={image.id}
        onClick={(event) => (isSelecting ? onToggle(event.shiftKey) : onOpen())}
        aria-pressed={isSelecting ? isSelected : undefined}
        title={image.path}
        className="flex h-14 w-full min-w-0 scroll-my-32 cursor-pointer items-center gap-3 rounded-md pr-2 pl-1 text-left outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-(--backdrop)">
          {imageError ? (
            <span className="flex size-full items-center justify-center bg-muted text-muted-foreground">
              <ImageOff aria-label="Couldn’t load" className="size-4" />
            </span>
          ) : (
            <span className="absolute inset-[8%]">
              <Image
                src={image.rawUrl}
                alt=""
                fill
                sizes="40px"
                className={imageFitClass(image.extension)}
                onError={() => setImageError(true)}
              />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm leading-5 text-foreground">{image.name}</span>
          <span className="block truncate text-xs leading-4 text-muted-foreground">
            {image.folder === "/" ? "Top level" : image.folder}
          </span>
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {formatBytes(image.size)}
        </span>
      </button>
    </div>
  );
}
