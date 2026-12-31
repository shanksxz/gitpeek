import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { ZipStatus } from "@/features/gallery/hooks/use-zip-download";
import { formatBytes } from "@/features/gallery/lib/image-utils";
import { ZIP_MAX_BYTES, ZIP_MAX_IMAGES } from "@/features/gallery/lib/zip-images";

const buttonClass = "h-9 px-3 text-sm";

function countImages(count: number): string {
  return `${count.toLocaleString("en")} ${count === 1 ? "image" : "images"}`;
}

function describe(status: ZipStatus, count: number, bytes: number): string {
  if (status.step === "downloading") {
    return `Downloading ${status.completed.toLocaleString("en")} of ${countImages(status.total)}`;
  }
  if (status.step === "done") {
    if (status.failed === 0) return `Saved ${countImages(status.saved)}`;
    const failure = `${countImages(status.failed)} couldn’t be downloaded`;
    return status.saved === 0 ? failure : `Saved ${countImages(status.saved)}. ${failure}.`;
  }
  if (count > ZIP_MAX_IMAGES) {
    return `${countImages(count)} selected. One zip holds up to ${ZIP_MAX_IMAGES.toLocaleString("en")}.`;
  }
  if (bytes > ZIP_MAX_BYTES) {
    return `${formatBytes(bytes)} selected. One zip holds up to ${formatBytes(ZIP_MAX_BYTES)}.`;
  }
  return `${count.toLocaleString("en")} selected, ${formatBytes(bytes)}`;
}

interface SelectionBarProps {
  count: number;
  bytes: number;
  /** How many images the filters show, or null when they are all selected. */
  selectableCount: number | null;
  status: ZipStatus;
  onSelectAll: () => void;
  onClear: () => void;
  onDownload: () => void;
  onCancel: () => void;
}

/** Hidden until an image is selected. */
export function SelectionBar({
  count,
  bytes,
  selectableCount,
  status,
  onSelectAll,
  onClear,
  onDownload,
  onCancel,
}: SelectionBarProps) {
  if (count === 0 && status.step !== "downloading") return null;

  const isTooLarge = count > ZIP_MAX_IMAGES || (count > 1 && bytes > ZIP_MAX_BYTES);

  return (
    <section
      aria-label="Selected images"
      className="sticky bottom-0 z-10 -mx-4 mt-auto flex flex-wrap items-center gap-2 border-t border-border bg-background px-4 py-3 md:mx-0 md:cover-outlines md:px-0"
    >
      {status.step === "downloading" ? null : (
        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Clear selection"
          className="-ml-2"
          onClick={onClear}
        >
          <X aria-hidden="true" />
        </Button>
      )}
      <p role="status" className="min-w-0 flex-1 basis-40 text-sm tabular-nums">
        {describe(status, count, bytes)}
      </p>
      {status.step === "downloading" ? (
        <>
          <progress
            aria-label="Download progress"
            value={status.completed}
            max={status.total}
            className="h-1.5 min-w-24 flex-1 accent-primary"
          />
          <Button variant="outline" className={buttonClass} onClick={onCancel}>
            Cancel
          </Button>
        </>
      ) : (
        <div className="flex items-center gap-2 max-sm:w-full max-sm:*:flex-1">
          {selectableCount === null ? null : (
            <Button variant="outline" className={buttonClass} onClick={onSelectAll}>
              Select all
              <span className="tabular-nums opacity-70 max-sm:hidden">
                {selectableCount.toLocaleString("en")}
              </span>
            </Button>
          )}
          <Button className={buttonClass} onClick={onDownload} disabled={isTooLarge}>
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      )}
    </section>
  );
}
