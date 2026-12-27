import type { Metadata } from "next";

import { Gallery } from "@/features/gallery/components/gallery";
import { githubUrl } from "@/features/github/lib/github-url";

interface GalleryPageProps {
  params: Promise<{ owner: string; repo: string }>;
  searchParams: Promise<{ branch?: string }>;
}

export async function generateMetadata({ params }: GalleryPageProps): Promise<Metadata> {
  const { owner, repo } = await params;
  return { title: `${owner}/${repo}` };
}

export default async function Page({ params, searchParams }: GalleryPageProps) {
  const [{ owner, repo }, { branch }] = await Promise.all([params, searchParams]);
  const sourceUrl = githubUrl({ owner, repo, branch });

  // The key gives each repo and branch a fresh gallery, with no leftover search or open image.
  return <Gallery key={sourceUrl} repo={{ owner, repo, branch, sourceUrl }} />;
}
