"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import type { RepoImage } from "@/features/gallery/types";

interface ImageRowProps {
  image: RepoImage;
  onOpen: () => void;
}

/** One line of the list view. Its height is LIST_ROW_REM in view-layout.ts. */
export function ImageRow({ image, onOpen }: ImageRowProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      title={image.path}
      className="flex h-14 w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 text-left outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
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
  );
}
