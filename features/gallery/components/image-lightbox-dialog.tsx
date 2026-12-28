"use client";

import { useState } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import axios from "axios";
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import type { Size } from "@/features/gallery/lib/zoom";
import type { Backdrop, RepoImage } from "@/features/gallery/types";

import { BackdropToggle } from "./backdrop-toggle";
import { CopyMenu } from "./copy-menu";
import { ThumbnailStrip } from "./thumbnail-strip";
import { ViewerStage } from "./viewer-stage";

interface LightboxProps {
  image: RepoImage;
  /** The images being browsed, and where the open one is among them. */
  images: RepoImage[];
  index: number;
  backdrop: Backdrop;
  onBackdropChange: (backdrop: Backdrop) => void;
  onClose: () => void;
  onNavigate: (imageId: string) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

export function ImageLightboxDialog({
  image,
  images,
  index,
  backdrop,
  onBackdropChange,
  onClose,
  onNavigate,
  onPrevious,
  onNext,
}: LightboxProps) {
  const [measured, setMeasured] = useState<{ id: string; size: Size } | null>(null);

  useHotkeys([
    { hotkey: "ArrowLeft", callback: () => onPrevious?.() },
    { hotkey: "ArrowRight", callback: () => onNext?.() },
  ]);

  // Vector images scale to any size, so theirs would say little.
  const dimensions =
    measured?.id === image.id && image.extension !== "svg"
      ? `${measured.size.width} × ${measured.size.height}`
      : null;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="inset-0 top-0 left-0 flex h-dvh w-full translate-x-0 translate-y-0 flex-col gap-0 border-0 sm:rounded-none"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-6">
          <div className="min-w-0">
            <DialogTitle className="truncate text-sm leading-5 font-medium">
              {image.name}
            </DialogTitle>
            <DialogDescription className="truncate">
              {image.folder === "/" ? "Repo root" : image.folder}
            </DialogDescription>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <CopyMenu image={image} />
            <Button asChild variant="outline" className="h-9 min-w-9 text-sm max-sm:px-0">
              <a href={image.githubUrl} target="_blank" rel="noopener noreferrer">
                <span className="max-sm:sr-only">GitHub</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <DownloadButton image={image} />
            <DialogClose asChild>
              <Button variant="ghost" size="icon-lg" aria-label="Close">
                <X aria-hidden="true" />
              </Button>
            </DialogClose>
          </div>
        </div>

        <ViewerStage
          key={image.id}
          image={image}
          backdrop={backdrop}
          onNaturalSize={(size) => setMeasured({ id: image.id, size })}
          onPrevious={onPrevious}
          onNext={onNext}
        />

        {images.length > 1 ? (
          <ThumbnailStrip
            images={images}
            activeIndex={index}
            backdrop={backdrop}
            onNavigate={onNavigate}
          />
        ) : null}

        <div className="grid grid-cols-[auto_1fr] items-center gap-2 border-t px-4 py-3 md:grid-cols-[1fr_auto_1fr] md:px-6">
          <p className="col-span-2 truncate text-sm text-muted-foreground tabular-nums md:col-span-1">
            {image.extension.toUpperCase()}, {formatBytes(image.size)}
            {dimensions ? `, ${dimensions}` : ""}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon-lg"
              onClick={onPrevious}
              disabled={!onPrevious}
              aria-label="Previous image"
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <span className="min-w-16 text-center text-xs whitespace-nowrap tabular-nums sm:text-sm">
              {(index + 1).toLocaleString("en")} / {images.length.toLocaleString("en")}
            </span>
            <Button
              variant="outline"
              size="icon-lg"
              onClick={onNext}
              disabled={!onNext}
              aria-label="Next image"
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
          <BackdropToggle
            value={backdrop}
            onChange={onBackdropChange}
            className="justify-self-end"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function DownloadButton({ image }: { image: RepoImage }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const { data: blob } = await axios.get<Blob>(image.rawUrl, { responseType: "blob" });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = image.name;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 250);
    } catch {
      window.open(image.rawUrl, "_blank", "noopener,noreferrer");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Button
      className="h-9 min-w-9 px-3 text-sm max-sm:px-0"
      onClick={() => void handleDownload()}
      disabled={isDownloading}
      aria-busy={isDownloading}
    >
      {isDownloading ? (
        <Loader2 className="animate-spin" aria-hidden="true" />
      ) : (
        <Download aria-hidden="true" />
      )}
      <span className="max-sm:sr-only">{isDownloading ? "Saving…" : "Download"}</span>
    </Button>
  );
}
