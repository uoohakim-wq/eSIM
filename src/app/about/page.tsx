import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, Mail } from "lucide-react";
import { CITIES, FX_JPY_KRW, SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import { BUSINESS_INFO } from "@/data/siteContent";
import { ESIM_PLAN_COUNT, ESIM_PROVIDER_COUNT } from "@/lib/esim";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import PriceMethodSection from "@/components/landing/PriceMethodSection";

export const metadata: Metadata = {
  title: "회사 소개",
  description: `${SITE_NAME}는 일본 여행의 통신비·이동비를 판매처별로 비교해 1인 최저가를 보여주는 가격 비교 서비스예요.`,
  alternates: { canonical: "/about" },
};

// 가격 기준 (수집 방식·주기 등 내부 로직은 노출하지 않음)
const DATA_SOURCES = [
  { label: "eSIM·포켓 와이파이·로밍", value: "판매처·통신사 공식 정보 기준 (요금제마다 확인일 표시)" },
  { label: "대중교통", value: "철도·지하철 운영사 공식 요금 (공항 왕복 + 시내 패스)" },
  { label: "렌터카", value: "대형 렌터카 공식 정가 + 면책보상 참고값" },
  { label: "엔화 환산", value: `${FX_JPY_KRW.source} (100엔 ${FX_JPY_KRW.per100}원, ${FX_JPY_KRW.checkedAt})` },
];

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="about" />
      <main>
        <section className="bg-brand-deep px-4 pb-16 pt-14 text-white sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-4xl">
            <p className="text-sm font-bold text-white/90">회사 소개</p>
            <h1 className="mt-3 text-balance break-keep text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              {SITE_NAME}는 {SITE_TAGLINE} 서비스예요
            </h1>
            <p className="mt-6 max-w-2xl break-keep text-lg leading-relaxed text-white/90">
              일본 여행에서 매번 비교하기 번거로운 통신비와 현지 이동비를 판매처별로 모아, 여행 일정과 인원에 맞는 1인 최저가를 바로
              보여드려요. 지금은 {CITIES.map((c) => c.name).join("·")} {CITIES.length}개 도시, eSIM 판매처 {ESIM_PROVIDER_COUNT}곳의 요금제{" "}
              {ESIM_PLAN_COUNT}개를 비교해요.
            </p>
            <Link
              href="/"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-deep transition hover:bg-brand-tint"
            >
              최저가 계산기 바로 가기
              <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </section>

        <section aria-labelledby="sources-title" className="bg-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <h2 id="sources-title" className="flex items-center gap-2 text-2xl font-black tracking-tight text-ink sm:text-3xl">
              <Database className="size-6 text-brand-deep" aria-hidden />
              가격 기준
            </h2>
            <dl className="mt-6 divide-y divide-line-soft rounded-3xl border border-line">
              {DATA_SOURCES.map((s) => (
                <div key={s.label} className="grid gap-1 px-5 py-4 sm:grid-cols-[16rem_1fr] sm:gap-4">
                  <dt className="break-keep font-bold text-ink">{s.label}</dt>
                  <dd className="break-keep text-ink-sub">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <PriceMethodSection />

        <section aria-labelledby="contact-title" className="bg-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
            <div>
              <h2 id="contact-title" className="flex items-center gap-2 text-2xl font-black tracking-tight text-ink">
                <Mail className="size-6 text-brand-deep" aria-hidden />
                문의
              </h2>
              <dl className="mt-4 space-y-2 text-ink-sub">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink">이메일</dt>
                  <dd className="break-all">{BUSINESS_INFO.email}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink">상호</dt>
                  <dd>{BUSINESS_INFO.companyName}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink">사업자등록번호</dt>
                  <dd>{BUSINESS_INFO.bizNumber}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
