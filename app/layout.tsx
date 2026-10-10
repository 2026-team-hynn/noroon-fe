import type { Metadata } from "next";
import localFont from "next/font/local";

import CacheClearFeedback from "@/components/common/CacheClearFeedback";
import SessionRouteGuard from "@/components/common/SessionRouteGuard";
import CompareItemsHydrator from "@/providers/CompareItemsHydrator";
import MapViewportProvider from "@/providers/MapViewportProvider";

import "./globals.css";

const pretendard = localFont({
  src: [
    {
      path: "../public/fonts/Pretendard-Thin.woff2",
      weight: "100",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-ExtraLight.woff2",
      weight: "200",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Black.woff2",
      weight: "900",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-pretendard-local",
});

export const metadata: Metadata = {
  title: "NOROON: 노른",
  description: "좋은 집보다 좋은 동네, 당신만의 노른존을 찾아요.",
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
 * @returns {JSX.Element} - Pretendard 폰트와 전역 스타일을 적용한 루트 레이아웃입니다.
 * @note App Router의 최상위 레이아웃입니다.
 * @author 목소연
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body
        className={`${pretendard.variable} ${pretendard.className} text-gray-900`}
      >
        <SessionRouteGuard>
          <CompareItemsHydrator>
            <MapViewportProvider>{children}</MapViewportProvider>
          </CompareItemsHydrator>
        </SessionRouteGuard>
        <CacheClearFeedback />
      </body>
    </html>
  );
}
