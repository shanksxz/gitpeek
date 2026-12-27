/** Vector art fills its frame; raster images are never enlarged past their real size. */
export function imageFitClass(extension: string): string {
  return extension === "svg" ? "object-contain" : "object-scale-down";
}
