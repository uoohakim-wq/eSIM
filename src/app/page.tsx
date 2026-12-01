import type { Metadata } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import TripPlanner from "@/components/landing/TripPlanner";
import PriceMethodSection from "@/components/landing/PriceMethodSection";
import TipsFaqSection from "@/components/landing/TipsFaqSection";

export const metadata: Metadata = {
  // 메인은 템플릿 없이 브랜드 + 설명 문구
  title: { absolute: `${SITE_NAME} | ${SITE_TAGLINE} · 판매처별 최저가 비교` },
  description:
    "일본 eSIM 요금제를 판매처별로 가격순 비교하고, 도쿄·오사카·후쿠오카·오키나와·삿포로 렌터카 실시간 가격과 대중교통 1인 이동비를 한 번에 확인하세요.",
  alternates: {
    canonical: "/",
  },
};


export default function HomePage() {
  return (
    <>
      <SiteHeader current="calculator" />
      <main>
        <TripPlanner
          initialCitySlug="tokyo"
          initialDays={4}
          hasTipsSection
          hero={{
            title: (
              <>
                일본 eSIM·렌터카,{" "}
                <span className="underline decoration-brand-bright decoration-[0.12em] underline-offset-[0.18em]">
                  판매처별 최저가
                </span>
                를 한눈에
              </>
            ),
            description:
              "여행지·인원·일정만 넣으면 eSIM 요금제는 판매처별 가격순으로, 현지 이동은 대중교통·렌터카 1인 금액으로 바로 보여드려요.",
          }}
        >
          <PriceMethodSection />
        </TripPlanner>
        <TipsFaqSection />
      </main>
      <SiteFooter />
    </>
  );
}
