import { notFound } from "next/navigation";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";
import TravelCalculator from "@/components/TravelCalculator";
import type { Metadata } from "next";

// 목록 밖 경로(/tokyo/99days 등)는 parseValidDays → notFound()로 404 처리.
// (cacheComponents 사용 중이라 `dynamicParams = false`는 쓸 수 없음)

export async function generateStaticParams() {
  const params: { city: string; days: string }[] = [];
  for (const c of CITIES) {
    for (const d of DAYS_OPTIONS) {
      params.push({ city: c.slug, days: `${d}days` });
    }
  }
  return params;
}

function parseValidDays(daysStr: string): number | null {
  if (!/^\d+days$/.test(daysStr)) return null;
  const days = parseInt(daysStr.replace("days", ""), 10);
  return DAYS_OPTIONS.includes(days) ? days : null;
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
    title: `${city.name} ${days - 1}박 ${days}일 eSIM · 포켓와이파이 · 렌터카 최저가 3초 계산기`,
    description: `${city.name} ${days}일 여행 시 통신사 로밍 vs eSIM vs 포켓와이파이 가격과 렌터카·교통패스 비용을 3초 만에 비교하세요.`,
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
    <main className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
          {city.airport} 출국 전 필수 체크
        </span>
        <h1 className="text-3xl font-extrabold text-gray-900">
          {city.name} {days - 1}박 {days}일 여행 고정비 계산기
        </h1>
        <p className="text-gray-600 text-sm">
          인원수만 조절하면 로밍·eSIM·포켓와이파이와 렌터카·교통패스 중 가장 저렴한 조합을 자동으로 계산합니다.
        </p>
      </header>

      <TravelCalculator city={city} initialDays={days} />

      <section className="bg-gray-50 rounded-xl p-5 space-y-3 text-sm text-gray-700">
        <h2 className="font-bold text-gray-900 text-base">{city.name} 여행 실전 팁</h2>
        <p><strong>통신 팁:</strong> {city.esimTip}</p>
        <p><strong>교통 팁:</strong> {city.transitTip}</p>
      </section>
    </main>
  );
}
