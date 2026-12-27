import { parseAsBoolean, parseAsString, parseAsStringLiteral } from "nuqs";

export const imageTypeFilters = [
  "all",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "svg",
  "webp",
  "avif",
  "bmp",
  "ico",
] as const;

export const imageSortOptions = ["path", "name", "size-desc", "size-asc"] as const;

export const backdropOptions = ["grey", "light", "dark"] as const;

export const filterParsers = {
  type: parseAsStringLiteral(imageTypeFilters).withDefault("all"),
  folder: parseAsString.withDefault("all"),
  subfolders: parseAsBoolean.withDefault(true),
  search: parseAsString.withDefault(""),
  sort: parseAsStringLiteral(imageSortOptions).withDefault("path"),
  backdrop: parseAsStringLiteral(backdropOptions).withDefault("grey"),
};

export function isImageSort(value: string): value is (typeof imageSortOptions)[number] {
  return (imageSortOptions as readonly string[]).includes(value);
}
