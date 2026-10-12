import type { Viewport } from "next";

import { COLORS } from "@/src/lib/colors";

/** 모바일 다크 화면과 데스크탑 라이트 화면의 브라우저 UI 색상입니다. */
export const RESPONSIVE_DARK_VIEWPORT: Viewport = {
  themeColor: [
    { media: "(max-width: 1023px)", color: COLORS.gray[800] },
    { media: "(min-width: 1024px)", color: COLORS.common.white },
  ],
};
