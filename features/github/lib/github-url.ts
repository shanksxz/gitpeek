interface RepoLocation {
  owner: string;
  repo: string;
  branch?: string;
}

/** The repo's page on GitHub. Branch names can hold characters like `#`, so they are encoded. */
export function githubUrl({ owner, repo, branch }: RepoLocation): string {
  const base = `https://github.com/${owner}/${repo}`;
  return branch ? `${base}/tree/${encodeURIComponent(branch).replaceAll("%2F", "/")}` : base;
}
