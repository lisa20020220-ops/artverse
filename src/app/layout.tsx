import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/noto-serif-kr/400.css";
import "@fontsource/noto-serif-kr/600.css";
import "@fontsource/noto-serif-kr/700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARTVERSE",
  description: "그림 속 이야기를 알면, 직접 보고 싶어진다",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF7F0",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          {/* 데스크톱에서는 가운데 정렬된 모바일 프레임으로 보인다 (390px 기준 디자인) */}
          <div className="relative mx-auto min-h-dvh max-w-phone bg-paper shadow-[0_0_40px_rgba(31,30,28,0.08)]">
            {children}
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
