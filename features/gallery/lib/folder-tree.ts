import type { RepoImage } from "@/features/gallery/types";

export interface FolderNode {
  path: string;
  name: string;
  depth: number;
  /** Images right inside this folder. */
  directCount: number;
  /** Images inside this folder and all its subfolders. */
  totalCount: number;
  children: FolderNode[];
}

export interface FolderTree {
  roots: FolderNode[];
  /** Images outside any folder. */
  topLevelCount: number;
  imageCount: number;
}

export interface FolderRow {
  /** The value for the folder filter: a path, "/" for the top level, or "all". */
  folder: string;
  name: string;
  depth: number;
  count: number;
  canExpand: boolean;
  isExpanded: boolean;
}

/** `a/b/c` gives `a`, `a/b` and `a/b/c`. */
export function getFolderChain(folder: string): string[] {
  const segments = folder.split("/").filter(Boolean);
  return segments.map((_, index) => segments.slice(0, index + 1).join("/"));
}

const { compare } = new Intl.Collator("en", { numeric: true });

/** Folders that hold images at any depth, with counts. Folders without images are left out. */
export function buildFolderTree(images: RepoImage[]): FolderTree {
  const nodes = new Map<string, FolderNode>();
  const roots: FolderNode[] = [];
  let topLevelCount = 0;

  for (const { folder } of images) {
    if (folder === "/") {
      topLevelCount += 1;
      continue;
    }

    let siblings = roots;
    for (const [depth, path] of getFolderChain(folder).entries()) {
      let node = nodes.get(path);
      if (!node) {
        const name = path.slice(path.lastIndexOf("/") + 1);
        node = { path, name, depth, directCount: 0, totalCount: 0, children: [] };
        nodes.set(path, node);
        siblings.push(node);
      }
      node.totalCount += 1;
      if (path === folder) node.directCount += 1;
      siblings = node.children;
    }
  }

  roots.sort((a, b) => compare(a.name, b.name));
  for (const node of nodes.values()) node.children.sort((a, b) => compare(a.name, b.name));

  return { roots, topLevelCount, imageCount: images.length };
}

/** There is nothing to choose when every image sits in the same folder. */
export function hasFolderChoice({ roots, topLevelCount }: FolderTree): boolean {
  if (roots.length === 0) return false;
  return topLevelCount > 0 || roots.length > 1 || roots.some((root) => root.children.length > 0);
}

/** The rows on show, given which folders are expanded. */
export function listFolderRows(
  { roots, topLevelCount, imageCount }: FolderTree,
  expanded: ReadonlySet<string>,
  includeSubfolders: boolean,
): FolderRow[] {
  const plainRow = { depth: 0, canExpand: false, isExpanded: false };
  const rows: FolderRow[] = [{ ...plainRow, folder: "all", name: "All images", count: imageCount }];
  if (topLevelCount > 0) {
    rows.push({ ...plainRow, folder: "/", name: "Top level", count: topLevelCount });
  }

  const addRows = (nodes: FolderNode[]) => {
    for (const { path, name, depth, directCount, totalCount, children } of nodes) {
      const isExpanded = children.length > 0 && expanded.has(path);
      rows.push({
        folder: path,
        name,
        depth,
        count: includeSubfolders ? totalCount : directCount,
        canExpand: children.length > 0,
        isExpanded,
      });
      if (isExpanded) addRows(children);
    }
  };
  addRows(roots);

  return rows;
}
