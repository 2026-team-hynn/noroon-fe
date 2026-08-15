export const BREAKPOINTS = {
  desktop: 1024,
} as const;

export const MEDIA_QUERIES = {
  mobile: `(max-width: ${BREAKPOINTS.desktop - 1}px)`,
  desktop: `(min-width: ${BREAKPOINTS.desktop}px)`,
} as const;

export const ADAPTIVE_UI_RULE = {
  mobile: "1024px 미만",
  desktop: "1024px 이상",
} as const;
