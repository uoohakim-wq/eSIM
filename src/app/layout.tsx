import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/data/japanData";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // 하위 페이지 제목 뒤에 " | 새로트래블"이 자동으로 붙음
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "일본 eSIM 요금제를 판매처별 가격순으로 비교하고, 도쿄·오사카·후쿠오카·오키나와·삿포로 렌터카 실시간 가격과 대중교통 1인 이동비를 확인하세요.",
  applicationName: SITE_NAME,
  openGraph: {
    siteName: SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
  // canonical은 각 페이지에서 지정 (여기 두면 404·신규 페이지까지 모두 '/'를 상속)
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 애드센스 게시자 ID는 페이지 소스에 공개되는 값이라 기본값으로 둠 (환경변수로 덮어쓰기 가능)
  const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-3025747717864404";
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;           // 예: G-XXXXXXXXXX

  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <head>
        {/* Pretendard Variable (SIL OFL 1.1) 다이나믹 서브셋 */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        {/* 구글 애드센스: next/script가 붙이는 data-nscript 속성을 AdSense가 경고하므로 일반 script 태그 사용 */}
        {ADSENSE_ID && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
            crossOrigin="anonymous"
          />
        )}
        {/* Travelpayouts 사이트 연결·확인 스크립트 (대시보드 제공 코드, 비동기 로드) */}
        <script
          data-cmp-ab="2"
          dangerouslySetInnerHTML={{
            __html: `(function(){var s=document.createElement("script");s.async=1;s.setAttribute("data-cmp-ab","2");s.src="https://emrld.ltd/NjA4OTky.js?t=608992";document.head.appendChild(s);})();`,
          }}
        />
      </head>
      <body className="bg-white text-ink antialiased">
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
