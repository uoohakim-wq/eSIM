import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Database, HandCoins, Mail } from "lucide-react";
import { CITIES, FX_JPY_KRW, SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import { BUSINESS_INFO } from "@/data/siteContent";
import { ESIM_PLAN_COUNT, ESIM_PROVIDER_COUNT } from "@/lib/esim";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import PriceMethodSection from "@/components/landing/PriceMethodSection";

export const metadata: Metadata = {
  title: "회사 소개",
  description: `${SITE_NAME}는 일본 여행의 통신비·이동비를 판매처별로 비교해 1인 최저가를 보여주는 가격 비교 서비스예요. 가격 출처와 갱신 주기, 수익 구조를 공개합니다.`,
  alternates: { canonical: "/about" },
};

// 가격 출처·갱신 주기: 실제 구현과 일치하는 내용만
const DATA_SOURCES = [
  { label: "국내 eSIM (도시락eSIM·말톡·로밍도깨비)", value: "판매처 공개 상품 정보를 3시간마다 자동 확인" },
  { label: "해외 eSIM·포켓 와이파이·통신사 로밍", value: "판매처·통신사 공식 요금표 확인 (요금제마다 확인일 표시)" },
  { label: "대중교통", value: "철도·지하철 운영사 공식 요금 (공항 왕복 + 시내 패스)" },
  { label: "렌터카", value: "대형 렌터카 4사 공식 정가 + 면책보상 참고값, 실제 가격은 비교 사이트 실시간 검색" },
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
              가격은 어디서 가져오나요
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

        <section aria-labelledby="revenue-title" className="bg-white">
          <div className="mx-auto grid max-w-4xl gap-6 px-4 py-16 sm:px-6 md:grid-cols-2">
            <div>
              <h2 id="revenue-title" className="flex items-center gap-2 text-2xl font-black tracking-tight text-ink">
                <HandCoins className="size-6 text-brand-deep" aria-hidden />
                어떻게 운영되나요
              </h2>
              <p className="mt-4 break-keep leading-relaxed text-ink-sub">
                일부 판매처 링크는 제휴 링크라, 그 링크를 통해 구매하면 판매처로부터 소정의 수수료를 받아요. 사이트 광고 수익도
                있어요. 수수료 여부는 순위에 영향을 주지 않고, 제휴 링크가 아닌 판매처도 같은 기준으로 비교해요.
              </p>
            </div>
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-black tracking-tight text-ink">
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
