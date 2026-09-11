export const TYPOGRAPHY = {
  display1Sb36: "typo-display1-sb-36",
  display2Sb32: "typo-display2-sb-32",
  display2M32: "typo-display2-m-32",
  display3M28: "typo-display3-m-28",
  head1Sb24: "typo-head1-sb-24",
  head1M24: "typo-head1-m-24",
  head2Sb20: "typo-head2-sb-20",
  head2M20: "typo-head2-m-20",
  head3M18: "typo-head3-m-18",
  head3R18: "typo-head3-r-18",
  body1B15: "typo-body1-b-15",
  body1Sb15: "typo-body1-sb-15",
  body1M15: "typo-body1-m-15",
  body1R15: "typo-body1-r-15",
  body3M13: "typo-body3-m-13",
  body3R13: "typo-body3-r-13",
  caption1M11: "typo-caption1-m-11",
  caption1R11: "typo-caption1-r-11",
} as const;

export const TYPOGRAPHY_FONT_FAMILY =
  "var(--font-pretendard-local), var(--font-pretendard), sans-serif";

const TYPOGRAPHY_BASE_TOKEN = {
  fontFamily: TYPOGRAPHY_FONT_FAMILY,
} as const;

export const TYPOGRAPHY_TOKENS = {
  display1Sb36: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 36,
    fontWeight: 600,
    lineHeight: "150%",
    letterSpacing: "-0.03em",
  },
  display2Sb32: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 32,
    fontWeight: 600,
    lineHeight: "150%",
    letterSpacing: "-0.03em",
  },
  display2M32: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 32,
    fontWeight: 500,
    lineHeight: "150%",
    letterSpacing: "-0.03em",
  },
  display3M28: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 28,
    fontWeight: 500,
    lineHeight: "150%",
    letterSpacing: "-0.03em",
  },
  head1Sb24: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 24,
    fontWeight: 600,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  head1M24: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 24,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  head2Sb20: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 20,
    fontWeight: 600,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  head2M20: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 20,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  head3M18: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 18,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  head3R18: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 18,
    fontWeight: 400,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body1B15: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 15,
    fontWeight: 700,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body1Sb15: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 15,
    fontWeight: 600,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body1M15: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 15,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body1R15: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 15,
    fontWeight: 400,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body3M13: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  body3R13: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 13,
    fontWeight: 400,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  caption1M11: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 11,
    fontWeight: 500,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
  caption1R11: {
    ...TYPOGRAPHY_BASE_TOKEN,
    fontSize: 11,
    fontWeight: 400,
    lineHeight: "140%",
    letterSpacing: "-0.03em",
  },
} as const;

export type Typography = typeof TYPOGRAPHY;
export type TypographyTokens = typeof TYPOGRAPHY_TOKENS;
