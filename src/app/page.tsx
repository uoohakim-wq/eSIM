import type { Metadata } from "next";
import { SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import TripPlanner from "@/components/landing/TripPlanner";
import PriceMethodSection from "@/components/landing/PriceMethodSection";
import CommunitySection from "@/components/landing/CommunitySection";
import ScheduleLinks from "@/components/landing/ScheduleLinks";

export const metadata: Metadata = {
  // 메인은 템플릿 없이 브랜드 + 설명 문구
  title: { absolute: `${SITE_NAME} | ${SITE_TAGLINE} · 판매처별 최저가와 여행 고정비 계산` },
  description:
    "일본 eSIM 요금제를 판매처별로 가격순 비교하고, 도쿄·오사카·후쿠오카·오키나와·삿포로 렌터카 실시간 가격과 1인 여행 고정비를 한 번에 확인하세요.",
  alternates: {
    canonical: "/",
  },
};

const LOCAL_SECTIONS = ["calculator", "esim", "rental", "community"] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader localSections={LOCAL_SECTIONS} />
      <main>
        <TripPlanner
          initialCitySlug="tokyo"
          initialDays={4}
          hero={{
            title: (
              <>
                일본 eSIM·렌터카,{" "}
                <span className="underline decoration-brand decoration-[0.12em] underline-offset-[0.18em]">
                  판매처별 최저가
                </span>
                를 한눈에
              </>
            ),
            description:
              "여행 일정과 인원만 넣으면 eSIM 요금제를 가격순으로 비교하고, 렌터카·교통비까지 1인 고정비로 계산해 드려요.",
          }}
        >
          <PriceMethodSection />
        </TripPlanner>
        <CommunitySection />
        <ScheduleLinks />
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
