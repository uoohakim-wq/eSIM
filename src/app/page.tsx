"use client";

import { useState } from "react";
import Link from "next/link";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";
import TravelCalculator from "@/components/TravelCalculator";

export default function HomePage() {
  const [selectedCitySlug, setSelectedCitySlug] = useState("tokyo");
  const currentCity = CITIES.find((c) => c.slug === selectedCitySlug) || CITIES[0];

  return (
    <main className="max-w-2xl mx-auto px-4 py-10 space-y-10">
      <header className="text-center space-y-3">
        <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1 rounded-full">
          일본 여행 출국 전 3초 필수 체크
        </span>
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
          일본 여행 통신비 · 이동비 최저가 계산기
        </h1>
        <p className="text-gray-600 text-sm md:text-base">
          로밍 vs eSIM vs 포켓와이파이(인원 분할)와 대중교통 vs 렌터카 비용을 한 번에 비교하세요.
        </p>
      </header>

      {/* 도시 선택 탭 */}
      <div className="flex flex-wrap justify-center gap-2">
        {CITIES.map((city) => (
          <button
            key={city.slug}
            onClick={() => setSelectedCitySlug(city.slug)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition ${
              selectedCitySlug === city.slug
                ? "bg-blue-600 text-white shadow"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {city.name}
          </button>
        ))}
      </div>

      {/* 메인 계산기 */}
      <TravelCalculator city={currentCity} initialDays={4} />

      {/* SEO 내부 링크 허브 (25개 정적 페이지 연결) */}
      <section className="pt-6 border-t border-gray-200 space-y-4">
        <h2 className="text-lg font-bold text-gray-900">인기 일정별 상세 계산기 바로가기</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CITIES.map((city) => (
            <div key={city.slug} className="bg-gray-50 p-4 rounded-xl space-y-2">
              <h3 className="font-bold text-gray-800">{city.name} ({city.airport})</h3>
              <div className="flex flex-wrap gap-2">
                {DAYS_OPTIONS.map((d) => (
                  <Link
                    key={d}
                    href={`/${city.slug}/${d}days`}
                    className="text-xs bg-white border border-gray-200 hover:border-blue-500 hover:text-blue-600 px-2.5 py-1.5 rounded-lg transition"
                  >
                    {d - 1}박 {d}일
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
