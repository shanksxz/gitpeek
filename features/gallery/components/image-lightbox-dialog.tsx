"use client";

import { useState } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import axios from "axios";
import { ArrowUpRight, ChevronLeft, ChevronRight, Download, Loader2, X } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { imageFitClass } from "@/features/gallery/lib/image-fit";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import type { Backdrop, RepoImage } from "@/features/gallery/types";

import { BackdropToggle } from "./backdrop-toggle";
import { CopyMenu } from "./copy-menu";

interface LightboxProps {
  image: RepoImage;
  position: number;
  total: number;
  backdrop: Backdrop;
  onBackdropChange: (backdrop: Backdrop) => void;
  onClose: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
}

export function ImageLightboxDialog({
  image,
  position,
  total,
  backdrop,
  onBackdropChange,
  onClose,
  onPrevious,
  onNext,
}: LightboxProps) {
  useHotkeys([
    { hotkey: "ArrowLeft", callback: () => onPrevious?.() },
    { hotkey: "ArrowRight", callback: () => onNext?.() },
  ]);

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

        <LightboxStage key={image.id} image={image} backdrop={backdrop} />

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3 md:px-6">
          <p className="text-sm text-muted-foreground">
            {image.extension.toUpperCase()}, {formatBytes(image.size)}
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
            <span className="min-w-16 text-center text-sm tabular-nums">
              {position.toLocaleString("en")} / {total.toLocaleString("en")}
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

function LightboxStage({ image, backdrop }: { image: RepoImage; backdrop: Backdrop }) {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  return (
    <div data-backdrop={backdrop} className="relative min-h-0 flex-1 bg-(--backdrop)">
      {status === "error" ? (
        <p className="flex h-full items-center justify-center bg-muted text-muted-foreground">
          This image couldn’t be loaded
        </p>
      ) : (
        <div className="absolute inset-4 md:inset-10">
          <Image
            src={image.rawUrl}
            alt={image.name}
            fill
            sizes="100vw"
            loading="eager"
            className={imageFitClass(image.extension)}
            onLoad={() => setStatus("ready")}
            onError={() => setStatus("error")}
          />
        </div>
      )}
      {status === "loading" ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full bg-background p-3">
            <Loader2 className="size-5 animate-spin" aria-label="Loading image" />
          </div>
        </div>
      ) : null}
    </div>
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
