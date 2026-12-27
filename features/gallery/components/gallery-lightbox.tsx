"use client";

import type { Backdrop, RepoImage } from "@/features/gallery/types";

import { ImageLightboxDialog } from "./image-lightbox-dialog";

interface GalleryLightboxProps {
  images: RepoImage[];
  activeImageId: string | null;
  backdrop: Backdrop;
  onBackdropChange: (backdrop: Backdrop) => void;
  onClose: () => void;
  onNavigate: (imageId: string) => void;
}

export function GalleryLightbox({
  images,
  activeImageId,
  backdrop,
  onBackdropChange,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const index = activeImageId ? images.findIndex((image) => image.id === activeImageId) : -1;
  const image = images[index];
  if (!image) return null;

  const previous = images[index - 1];
  const next = images[index + 1];

  return (
    <ImageLightboxDialog
      image={image}
      position={index + 1}
      total={images.length}
      backdrop={backdrop}
      onBackdropChange={onBackdropChange}
      onClose={onClose}
      onPrevious={previous ? () => onNavigate(previous.id) : undefined}
      onNext={next ? () => onNavigate(next.id) : undefined}
    />
  );
}
