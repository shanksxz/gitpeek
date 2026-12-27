"use client";

import { useState } from "react";
import Image from "next/image";

import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import type { RepoImage } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

interface ImageCardProps {
  image: RepoImage;
  onOpen: () => void;
}

export function ImageCard({ image, onOpen }: ImageCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      title={image.path}
      className="group block w-full min-w-0 cursor-pointer text-left outline-none"
    >
      <span className="relative block aspect-square overflow-hidden rounded-md bg-(--backdrop) outline-2 outline-offset-2 outline-transparent transition-[outline-color] group-hover:outline-border group-focus-visible:outline-ring">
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
      <span className="mt-2 block truncate font-mono text-xs leading-4 text-foreground">
        {image.name}
      </span>
      <span className="block truncate text-xs leading-4 text-muted-foreground">
        {image.extension.toUpperCase()}, {formatBytes(image.size)}
      </span>
    </button>
  );
}
