import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "NOROON: 노른",
  description: "좋은 집보다 좋은 동네, 당신만의 노른자 땅을 찾아서",
  manifest: "/favicons/site.webmanifest",
  icons: {
    icon: [
      {
        url: "/favicons/favicon.ico",
        sizes: "any",
      },
      {
        url: "/favicons/favicon.svg",
        type: "image/svg+xml",
      },
      {
        url: "/favicons/favicon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/favicons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: ["/favicons/favicon.ico"],
  },
};

/**
 * @component RootLayout
 *
 * @param {{ children: React.ReactNode }} props - 앱 전체에 렌더링할 페이지입니다.
 * @returns {JSX.Element} - 전역 스타일을 적용한 루트 레이아웃입니다.
 * @note App Router의 최상위 레이아웃입니다.
 * @author 목소연
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="bg-white text-neutral-900">{children}</body>
    </html>
  );
}
