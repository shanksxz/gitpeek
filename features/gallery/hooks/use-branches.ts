import { useQuery } from "@tanstack/react-query";

import { fetchGithubBranches } from "@/features/github/lib/fetch-repo-tree";

interface UseBranchesOptions {
  owner: string;
  repo: string;
  /** Kept off until the list is needed, because GitHub allows few requests without a login. */
  enabled: boolean;
}

export function useBranches({ owner, repo, enabled }: UseBranchesOptions) {
  return useQuery({
    queryKey: ["repo-branches", owner, repo],
    queryFn: ({ signal }) => fetchGithubBranches({ owner, repo, signal }),
    enabled,
    retry: false,
    staleTime: 1000 * 60 * 10,
  });
}
