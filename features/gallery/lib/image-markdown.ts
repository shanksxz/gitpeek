import type { RepoImage } from "@/features/gallery/types";

/** Markdown that shows the image. Brackets in a file name would otherwise end the link early. */
export function imageMarkdown({ name, rawUrl }: Pick<RepoImage, "name" | "rawUrl">): string {
  const alt = name.replace(/[\\[\]]/g, "\\$&");
  const url = rawUrl.replaceAll("(", "%28").replaceAll(")", "%29");
  return `![${alt}](${url})`;
}
