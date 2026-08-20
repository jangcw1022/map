import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "밥집지도 - 지역과 음식 카테고리로 찾는 우리 동네 식당",
  description: "시/도, 시/군/구, 음식 카테고리로 조건을 좁혀 원하는 식당 목록을 바로 확인하세요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full">
      <head>
        <link href="https://cdn.jsdelivr.net" rel="preconnect" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link crossOrigin="" href="https://fonts.gstatic.com" rel="preconnect" />
        {/* Toss-tone geometric sans — Pretendard variable, served from jsdelivr */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- root layout, applies to every route */}
        <link
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- root layout, applies to every route */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-background font-body-md min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
