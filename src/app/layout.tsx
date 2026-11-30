import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SITE_URL } from "@/data/japanData";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "일본 여행 통신비·이동비 3초 최저가 계산기 | eSIM·포켓와이파이·렌터카",
  description:
    "도쿄·오사카·후쿠오카·오키나와·삿포로 여행 시 통신사 로밍, eSIM, 포켓와이파이와 렌터카·교통패스 최저가 조합을 3초 만에 계산하세요.",
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID; // 예: ca-pub-1234567890123456
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;           // 예: G-XXXXXXXXXX

  return (
    <html lang="ko">
      <head>
        {/* 구글 애드센스 */}
        {ADSENSE_ID && (
          <Script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </head>
      <body className="bg-slate-50 text-gray-900 antialiased">
        {children}

        {/* 구글 애널리틱스 (GA4) */}
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
