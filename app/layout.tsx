import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "noroon",
  description: "노른",
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-white text-neutral-900">
        {children}
      </body>
    </html>
  );
}
