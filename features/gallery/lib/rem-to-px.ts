/** Browsers let people change the base text size, so sizes that hold text have to follow it. */
export function remToPx(rem: number): number {
  return rem * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
}
