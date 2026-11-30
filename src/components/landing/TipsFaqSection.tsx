"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Smartphone, TrainFront } from "lucide-react";
import { DAYS_OPTIONS } from "@/data/japanData";
import { CITY_TIPS, FAQ_ITEMS, TIPS_UPDATED } from "@/data/siteContent";
import { formatNightsDays } from "@/lib/format";

type Tab = "tips" | "faq";

const TABS: { key: Tab; label: string }[] = [
  { key: "tips", label: "도시별 실전 팁" },
  { key: "faq", label: "자주 묻는 질문" },
];

// 대표 일정(4일, 없으면 첫 일정) 상세 계산기로 연결
const defaultDays = DAYS_OPTIONS.includes(4) ? 4 : DAYS_OPTIONS[0];

export default function TipsFaqSection() {
  const [tab, setTab] = useState<Tab>("tips");

  return (
    <section id="tips" aria-labelledby="tips-title" className="-scroll-mt-14 bg-surface-alt">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="tips-title" className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
              여행 팁 & 자주 묻는 질문
            </h2>
            <p className="mt-3 break-keep text-ink-sub">
              도시별 통신·교통 팁과 가격 기준을 정리했어요. (운영팀 확인 {TIPS_UPDATED})
            </p>
          </div>
          <div role="group" aria-label="보기 선택" className="flex flex-wrap gap-2">
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(t.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? "border-brand bg-brand font-bold text-white"
                      : "border-line bg-white font-semibold text-ink-sub hover:border-brand hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === "tips" ? (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CITY_TIPS.map((tip) => (
              <li key={tip.citySlug}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-xl shadow-black/5">
                  <h3 className="text-lg font-bold text-ink">{tip.cityName}</h3>
                  <dl className="mt-4 space-y-4 text-sm leading-relaxed">
                    <div>
                      <dt className="flex items-center gap-1.5 font-bold text-ink">
                        <Smartphone className="size-4 text-brand-deep" aria-hidden />
                        통신
                      </dt>
                      <dd className="mt-1 break-keep text-ink-sub">{tip.telecom}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1.5 font-bold text-ink">
                        <TrainFront className="size-4 text-brand-deep" aria-hidden />
                        교통
                      </dt>
                      <dd className="mt-1 break-keep text-ink-sub">{tip.transport}</dd>
                    </div>
                  </dl>
                  <Link
                    href={`/${tip.citySlug}/${defaultDays}days`}
                    className="mt-auto self-start rounded-full pt-5 text-sm font-bold text-brand-deep underline-offset-4 hover:underline"
                  >
                    {tip.cityName} {formatNightsDays(defaultDays)} 계산기 →
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10 divide-y divide-line rounded-3xl border border-line bg-white">
            {FAQ_ITEMS.map((item) => (
              // 네이티브 details/summary: 키보드·스크린리더 펼침 상태 기본 지원
              <details key={item.id} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-lg font-bold text-ink">
                  <span className="break-keep">{item.question}</span>
                  <ChevronDown
                    className="mt-0.5 size-5 shrink-0 text-ink-sub transition-transform group-open:rotate-180 motion-reduce:transition-none"
                    aria-hidden
                  />
                </summary>
                <p className="mt-3 break-keep text-sm leading-relaxed text-ink-sub">{item.answer}</p>
              </details>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
