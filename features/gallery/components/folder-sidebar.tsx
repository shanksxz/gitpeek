import { SkipLink } from "@/components/layouts/skip-link";
import type { FolderTree } from "@/features/gallery/lib/folder-tree";

import { FolderBrowser, FolderBrowserSkeleton, type FolderBrowserProps } from "./folder-browser";

interface FolderSidebarProps extends Pick<FolderBrowserProps, "filters" | "setFilters"> {
  isPending: boolean;
  /** Null when there are no folders to choose between. */
  tree: FolderTree | null;
}

/** Folders beside the grid on wide screens. Narrower ones get FolderPanel instead. */
export function FolderSidebar({ isPending, tree, ...props }: FolderSidebarProps) {
  if (!isPending && !tree) return null;

  return (
    <nav
      aria-label="Folders"
      className="sticky top-0 hidden max-h-dvh w-60 shrink-0 flex-col self-start py-3 lg:flex"
    >
      <SkipLink href="#images">Skip folders</SkipLink>
      {tree ? <FolderBrowser tree={tree} {...props} /> : <FolderBrowserSkeleton />}
    </nav>
  );
}
