/**
 * The branch to open when Enter is pressed in the branch search box: the exact name if it exists,
 * then the first match, then whatever was typed, since GitHub lists only the first 100 branches.
 */
export function chooseBranch(branches: string[], typed: string): string | null {
  if (!typed) return null;
  if (branches.includes(typed)) return typed;

  const query = typed.toLowerCase();
  return branches.find((name) => name.toLowerCase().includes(query)) ?? typed;
}
