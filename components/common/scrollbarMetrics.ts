export type ScrollbarVariant = "overlay" | "reserved";

export const SCROLLBAR = {
  thickness: 4,
  pageThickness: 8,
  inset: 4,
  gutter: 14, // 10px content gap + 4px indicator
  minLength: 24,
  hideDelay: 800,
} as const;

export function getScrollbarMetrics(
  size: number,
  total: number,
  offset: number,
) {
  const range = total - size;
  const overflowing = size > 0 && range > 1;
  const length = overflowing
    ? Math.min(size, Math.max(SCROLLBAR.minLength, (size * size) / total))
    : 0;
  const position = overflowing
    ? Math.max(0, Math.min(1, offset / range)) * (size - length)
    : 0;
  return { overflowing, length, position };
}
