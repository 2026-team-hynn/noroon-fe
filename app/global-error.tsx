"use client";

import localFont from "next/font/local";

import PageError from "@/components/common/PageError";

import "./globals.css";

const errorFont = localFont({
  src: [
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
  ],
  display: "swap",
});

export default function GlobalError() {
  return (
    <html lang="ko">
      <body className={errorFont.className}>
        <PageError standalone theme="light" />
      </body>
    </html>
  );
}
