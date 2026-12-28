interface RepoFile {
  owner: string;
  repo: string;
  branch: string;
  path: string;
}

function encodePath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

/** The file itself. */
export function getRawUrl({ owner, repo, branch, path }: RepoFile): string {
  return `https://raw.githubusercontent.com/${owner}/${repo}/${encodeURIComponent(branch)}/${encodePath(path)}`;
}

/** The file's page on GitHub. */
export function getBlobUrl({ owner, repo, branch, path }: RepoFile): string {
  return `https://github.com/${owner}/${repo}/blob/${encodePath(branch)}/${encodePath(path)}`;
}
