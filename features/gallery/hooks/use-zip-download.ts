import { useEffect, useRef, useState } from "react";

import { downloadImage, saveBlob } from "@/features/gallery/lib/download-file";
import { getZipFileName, zipImages } from "@/features/gallery/lib/zip-images";
import type { RepoImage } from "@/features/gallery/types";

export type ZipStatus =
  | { step: "idle" }
  | { step: "downloading"; completed: number; total: number }
  | { step: "done"; saved: number; failed: number };

const IDLE: ZipStatus = { step: "idle" };

/** Saves one image as it is, or several as a zip. */
export function useZipDownload(repo: string, branch: string) {
  const [status, setStatus] = useState<ZipStatus>(IDLE);
  const controllerRef = useRef<AbortController | null>(null);

  // Leaving the page stops a download in progress.
  useEffect(() => () => controllerRef.current?.abort(), []);

  /** Returns the images that could not be downloaded. */
  const download = async (images: RepoImage[]): Promise<RepoImage[]> => {
    const [first, second] = images;
    if (!first || controllerRef.current) return [];

    const controller = new AbortController();
    controllerRef.current = controller;
    setStatus({ step: "downloading", completed: 0, total: images.length });

    try {
      if (!second) {
        await downloadImage(first);
        setStatus(IDLE);
        return [];
      }

      const { blob, failed } = await zipImages(images, {
        signal: controller.signal,
        onProgress: (progress) => setStatus({ step: "downloading", ...progress }),
      });
      if (blob) saveBlob(blob, getZipFileName(repo, branch));
      setStatus({ step: "done", saved: images.length - failed.length, failed: failed.length });
      return failed;
    } catch {
      setStatus(
        controller.signal.aborted ? IDLE : { step: "done", saved: 0, failed: images.length },
      );
      return [];
    } finally {
      controllerRef.current = null;
    }
  };

  return {
    status,
    download,
    cancel: () => controllerRef.current?.abort(),
    /** Clears the result of the last download. */
    dismiss: () => setStatus((current) => (current.step === "done" ? IDLE : current)),
  };
}
