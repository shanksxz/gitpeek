interface RepoLocation {
  owner: string;
  repo: string;
  branch?: string;
}

export function galleryHref({ owner, repo, branch }: RepoLocation): string {
  const path = `/gallery/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  return branch ? `${path}?branch=${encodeURIComponent(branch)}` : path;
}
