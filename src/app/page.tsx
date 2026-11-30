import type { Metadata } from "next";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import TripPlanner from "@/components/landing/TripPlanner";
import AboutSection from "@/components/landing/AboutSection";
import CommunitySection from "@/components/landing/CommunitySection";
import ScheduleLinks from "@/components/landing/ScheduleLinks";

// canonical '/'은 메인에만 지정 (title·description은 루트 레이아웃 값 사용)
export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const LOCAL_SECTIONS = ["calculator", "about", "products", "community"] as const;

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
                복잡한 여행 경비,{" "}
                <span className="underline decoration-brand decoration-[0.12em] underline-offset-[0.18em]">거품 뺀 최저가</span>로
                바로 계산하세요
              </>
            ),
            description:
              "통신비·현지 이동비를 1인 기준으로 바로 비교하고, 개별 예약·타사 패키지보다 투명한 직계약 인하우스 상품으로 이어가세요.",
          }}
        >
          <AboutSection />
        </TripPlanner>
        <CommunitySection />
        <ScheduleLinks />
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
