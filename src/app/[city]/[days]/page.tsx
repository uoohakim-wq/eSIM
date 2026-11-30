import { notFound } from "next/navigation";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";
import { formatNightsDays } from "@/lib/format";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import TripPlanner from "@/components/landing/TripPlanner";
import CityTipsSection from "@/components/landing/CityTipsSection";
import ScheduleLinks from "@/components/landing/ScheduleLinks";
import type { Metadata } from "next";

// 상세 페이지에 있는 섹션 (여행 팁·질문은 메인으로 이동)
const LOCAL_SECTIONS = ["calculator", "esim", "rental"] as const;

// generateStaticParams 목록 밖 경로(/tokyo/99days, /tokyo/03days, /seoul/3days 등)는 실제 404 응답
export const dynamicParams = false;

export async function generateStaticParams() {
  const params: { city: string; days: string }[] = [];
  for (const c of CITIES) {
    for (const d of DAYS_OPTIONS) {
      params.push({ city: c.slug, days: `${d}days` });
    }
  }
  return params;
}

// "03days" 같은 0 패딩 변형이 통과하지 않도록 문자열을 그대로 비교
function parseValidDays(daysStr: string): number | null {
  return DAYS_OPTIONS.find((d) => `${d}days` === daysStr) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; days: string }>;
}): Promise<Metadata> {
  const { city: citySlug, days: daysStr } = await params;
  const city = CITIES.find((c) => c.slug === citySlug);
  const days = parseValidDays(daysStr);
  if (!city || !days) return {};

  return {
    title: `${city.name} ${days - 1}박 ${days}일 eSIM 요금제 가격 비교 · 렌터카 실시간 최저가`,
    description: `${city.name} ${days}일 여행에 맞는 일본 eSIM 요금제를 판매처별 가격순으로 비교하고, 통신사 로밍·포켓와이파이·렌터카·교통패스 비용을 1인 기준으로 확인하세요.`,
    alternates: {
      canonical: `/${city.slug}/${days}days`,
    },
  };
}

export default async function CityDaysPage({
  params,
}: {
  params: Promise<{ city: string; days: string }>;
}) {
  const { city: citySlug, days: daysStr } = await params;
  const city = CITIES.find((c) => c.slug === citySlug);
  const days = parseValidDays(daysStr);
  if (!city || !days) notFound();

  return (
    <>
      <SiteHeader localSections={LOCAL_SECTIONS} />
      <main>
        <TripPlanner
          initialCitySlug={city.slug}
          initialDays={days}
          hero={{
            eyebrow: `${city.airport} 출국 전 필수 체크`,
            title: (
              <>
                {city.name} {formatNightsDays(days)}{" "}
                <span className="underline decoration-brand-bright decoration-[0.12em] underline-offset-[0.18em]">여행 고정비</span>{" "}
                계산기
              </>
            ),
            description: `${days}일 일정을 덮는 eSIM 요금제를 판매처별 가격순으로 비교하고, ${city.airport} 렌터카 실시간 가격과 1인 고정비를 확인하세요.`,
          }}
        >
          <CityTipsSection city={city} />
        </TripPlanner>
        <ScheduleLinks currentCitySlug={city.slug} currentDays={days} />
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
