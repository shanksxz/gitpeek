"use client";

import { useState } from "react";
import Image from "next/image";

import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import type { RepoImage } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

import { SelectCheckbox } from "./select-checkbox";

export interface ImageItemProps {
  image: RepoImage;
  isSelected: boolean;
  /** Whether any image is selected. Checkboxes then stay in view, and clicking an image picks it. */
  isSelecting: boolean;
  onOpen: () => void;
  onToggle: (isRange: boolean) => void;
}

export function ImageCard({ image, isSelected, isSelecting, onOpen, onToggle }: ImageItemProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="group relative min-w-0">
      <button
        type="button"
        data-image-id={image.id}
        onClick={(event) => (isSelecting ? onToggle(event.shiftKey) : onOpen())}
        aria-pressed={isSelecting ? isSelected : undefined}
        title={image.path}
        className="block w-full min-w-0 scroll-my-32 cursor-pointer text-left select-none outline-none"
      >
        <span
          className={cn(
            "relative block aspect-square overflow-hidden rounded-md bg-(--backdrop) outline-2 outline-offset-2 outline-transparent transition-[outline-color] group-hover:outline-border in-focus-visible:outline-ring",
            isSelected && "outline-foreground group-hover:outline-foreground",
          )}
        >
          {imageError ? (
            <span className="flex h-full items-center justify-center bg-muted p-4 text-center text-sm text-muted-foreground">
              Couldn’t load
            </span>
          ) : (
            <span className="absolute inset-[8%]">
              <Image
                src={image.rawUrl}
                alt={image.name}
                fill
                sizes="(max-width: 640px) 50vw, 240px"
                className={cn(imageFitClass(image.extension))}
                onError={() => setImageError(true)}
              />
            </span>
          )}
        </span>
        <span className="mt-2 block truncate text-[0.8125rem] leading-4 text-foreground">
          {image.name}
        </span>
        <span className="block truncate text-xs leading-4 text-muted-foreground">
          {image.extension.toUpperCase()}, {formatBytes(image.size)}
        </span>
      </button>
      <SelectCheckbox
        name={image.name}
        checked={isSelected}
        onToggle={onToggle}
        className={cn(
          "absolute top-0 left-0",
          !isSelecting &&
            "opacity-0 group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100",
        )}
      />
    </div>
  );
}
