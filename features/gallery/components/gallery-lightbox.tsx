"use client";

import type { Backdrop, RepoImage } from "@/features/gallery/types";

import { ImageLightboxDialog } from "./image-lightbox-dialog";

interface GalleryLightboxProps {
  /** The images being browsed, in order. */
  images: RepoImage[];
  /** Used when a link opens an image that its filters leave out. */
  allImages: RepoImage[];
  activeImageId: string | null;
  backdrop: Backdrop;
  onBackdropChange: (backdrop: Backdrop) => void;
  onClose: () => void;
  onNavigate: (imageId: string) => void;
}

export function GalleryLightbox({
  images,
  allImages,
  activeImageId,
  backdrop,
  onBackdropChange,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  if (!activeImageId) return null;

  const isActive = (candidate: RepoImage) => candidate.id === activeImageId;
  const browsed = images.some(isActive) ? images : allImages;
  const index = browsed.findIndex(isActive);
  const image = browsed[index];
  if (!image) return null;

  const previous = browsed[index - 1];
  const next = browsed[index + 1];

  return (
    <ImageLightboxDialog
      image={image}
      images={browsed}
      index={index}
      backdrop={backdrop}
      onBackdropChange={onBackdropChange}
      onClose={onClose}
      onNavigate={onNavigate}
      onPrevious={previous ? () => onNavigate(previous.id) : undefined}
      onNext={next ? () => onNavigate(next.id) : undefined}
    />
  );
}
