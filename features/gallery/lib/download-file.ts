import type { RepoImage } from "@/features/gallery/types";

export function saveBlob(blob: Blob, fileName: string): void {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers cancel the download if the address is released right away.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 250);
}

/** Saves one image, or opens it in a new tab if it can't be downloaded. */
export async function downloadImage(image: RepoImage): Promise<void> {
  try {
    const response = await fetch(image.rawUrl);
    if (!response.ok) throw new Error(`Download failed with status ${response.status}`);
    saveBlob(await response.blob(), image.name);
  } catch {
    window.open(image.rawUrl, "_blank", "noopener,noreferrer");
  }
}
