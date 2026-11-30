import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CalendarDays, Check, CircleCheck, CircleX, Clock, MapPin, ReceiptText, X } from "lucide-react";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";
import {
  INHOUSE_PRODUCTS,
  PEAK_PERIODS,
  PRODUCT_PAGES_INDEXABLE,
  getProductById,
} from "@/data/products";
import { formatDepartureDate, priceRange } from "@/lib/departures";
import { formatNightsDays, formatWon } from "@/lib/format";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Breadcrumb from "@/components/ui/Breadcrumb";
import IncludeFlags from "@/components/products/IncludeFlags";
import ItineraryTimeline from "@/components/products/ItineraryTimeline";
import ProductBookingPanel from "@/components/products/ProductBookingPanel";
import ProductLinkCard from "@/components/products/ProductLinkCard";
import ProductPageNotice from "@/components/products/ProductPageNotice";
import ProductGallery from "@/components/products/ProductGallery";

// 상세 페이지에는 메인 섹션이 없으므로 GNB는 모두 메인(/#id)으로 이동
const LOCAL_SECTIONS = [] as const;

// 상품 목록 밖 경로는 실제 404 응답
export const dynamicParams = false;

// 인하우스 비공개(INHOUSE_ENABLED=false) 동안에도 미리보기용으로 생성 (메뉴·사이트맵 미노출, noindex)
export function generateStaticParams() {
  return INHOUSE_PRODUCTS.map((p) => ({ productId: p.id }));
}

type Params = Promise<{ productId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) return {};

  return {
    title: `${product.title} | 1인 ${formatWon(product.pricePerPerson)}~`, // 뒤에 " | 새로트래블" 자동 추가
    description: `${product.summary}. 일차별 일정, 포함·불포함 사항, 인원별 총액을 한 번에 확인하세요.`,
    alternates: {
      canonical: `/products/${product.id}`,
    },
    // 미리보기·샘플 상품은 검색 노출 제외 (링크는 따라가도록 follow 유지)
    ...(!PRODUCT_PAGES_INDEXABLE && { robots: { index: false, follow: true } }),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) notFound();

  // 계산기 도시(일본)와 연결된 상품만 통신·교통비 계산기 안내
  const city = CITIES.find((c) => c.slug === product.citySlug);
  const calcHref = city && DAYS_OPTIONS.includes(product.days) ? `/${city.slug}/${product.days}days` : city ? "/#calculator" : null;
  const calcLabel = city ? `${city.name} ${formatNightsDays(product.days)} 통신·교통비 계산하기` : "";

  const others = INHOUSE_PRODUCTS.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.region === product.region),
    ...others.filter((p) => p.region !== product.region),
  ].slice(0, 3);

  const facts = [
    { icon: Clock, label: "여행 기간", value: `${product.nights}박 ${product.days}일` },
    { icon: MapPin, label: "여행지", value: product.cityLabel },
    { icon: CalendarDays, label: "출발", value: product.departure },
  ];

  return (
    <>
      <SiteHeader localSections={LOCAL_SECTIONS} />
      <main className="bg-surface-alt">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
          <Breadcrumb
            items={[
              { label: "홈", href: "/" },
              { label: "여행 상품", href: "/products" },
              { label: `${product.cityLabel} ${product.nights}박 ${product.days}일` },
            ]}
          />
          <ProductPageNotice />

          {/* 모바일: 상품 요약 → 가격 카드 → 상세 순서 / 데스크톱: 우측 가격 카드 고정 */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
            <header className="overflow-hidden rounded-3xl bg-white">
              <ProductGallery images={product.images} title={product.title} />
              <div className="p-6 sm:p-8">
              <p className="flex items-center gap-1 text-sm font-bold text-brand-deep">
                <MapPin className="size-4" aria-hidden />
                {product.cityLabel}
              </p>
              <h1 className="mt-2 text-balance break-keep text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl">
                {product.title}
              </h1>
              <p className="mt-3 break-keep text-ink-sub">{product.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-tint-ink">
                    {tag}
                  </li>
                ))}
              </ul>
              <dl className="mt-6 grid gap-3 sm:grid-cols-3">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-2xl bg-surface-alt p-4">
                    <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-sub">
                      <Icon className="size-4" aria-hidden />
                      {label}
                    </dt>
                    <dd className="mt-1 break-keep text-sm font-bold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                <IncludeFlags includes={product.includes} />
              </div>
              </div>
            </header>

            <aside aria-label="가격·예약 문의" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="lg:sticky lg:top-24">
                <ProductBookingPanel product={product} />
              </div>
            </aside>

            <div className="space-y-6 lg:col-start-1 lg:row-start-2">
              {product.description && (
                <section aria-labelledby="intro-title" className="rounded-3xl bg-white p-6 sm:p-8">
                  <h2 id="intro-title" className="text-xl font-black tracking-tight text-ink">
                    상품 소개
                  </h2>
                  <p className="mt-3 whitespace-pre-line break-keep leading-relaxed text-ink-sub">{product.description}</p>
                </section>
              )}

              <section aria-labelledby="highlights-title" className="rounded-3xl bg-white p-6 sm:p-8">
                <h2 id="highlights-title" className="text-xl font-black tracking-tight text-ink">
                  여행 하이라이트
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-ink">
                      <CircleCheck className="mt-0.5 size-4 shrink-0 text-brand-deep" aria-hidden />
                      <span className="break-keep">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 출발일별 요금 규칙: 기본가 + 추가 요금을 숨기지 않고 공개 */}
              <section aria-labelledby="pricing-title" className="rounded-3xl bg-white p-6 sm:p-8">
                <h2 id="pricing-title" className="flex items-center gap-2 text-xl font-black tracking-tight text-ink">
                  <ReceiptText className="size-5 text-brand-deep" aria-hidden />
                  출발일별 요금 안내
                </h2>
                <p className="mt-2 break-keep text-sm text-ink-sub">
                  성인 1인 기준이에요. 출발일에 해당하는 추가 요금이 기본가에 더해져요.
                </p>
                <dl className="mt-4 divide-y divide-line-soft rounded-2xl border border-line">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-sm text-ink-sub">기본가 (평일·비수기 출발, 2인 1실)</dt>
                    <dd className="font-bold tabular-nums text-ink">{formatWon(product.pricePerPerson)}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-sm text-ink-sub">주말(금·토) 출발</dt>
                    <dd className="font-bold tabular-nums text-ink">+{formatWon(product.pricing.weekendSurcharge)}</dd>
                  </div>
                  {PEAK_PERIODS.map((p) => (
                    <div key={p.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                      <dt className="text-sm text-ink-sub">
                        {p.label} ({formatDepartureDate(p.from)} ~ {formatDepartureDate(p.to)})
                      </dt>
                      <dd className="font-bold tabular-nums text-ink">+{formatWon(product.pricing.peakSurcharge)}</dd>
                    </div>
                  ))}
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-sm text-ink-sub">아동 (만 2~11세) 기본가</dt>
                    <dd className="font-bold tabular-nums text-ink">
                      {product.childPricePerPerson === null ? "문의 시 안내" : formatWon(product.childPricePerPerson)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3">
                    <dt className="text-sm text-ink-sub">1인 예약금</dt>
                    <dd className="font-bold tabular-nums text-ink">{formatWon(product.depositPerPerson)}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-ink-sub">
                  출발 가능 기간 중 성인 1인 {formatWon(priceRange(product).min)} ~ {formatWon(priceRange(product).max)}. 1인
                  1실 등 객실 조건 변경 요금은 문의 시 안내해요.
                </p>
              </section>

              <section aria-labelledby="itinerary-title" className="rounded-3xl bg-white p-6 sm:p-8">
                <h2 id="itinerary-title" className="text-xl font-black tracking-tight text-ink">
                  일차별 일정{" "}
                  <span className="text-base font-semibold text-ink-sub">
                    ({product.nights}박 {product.days}일)
                  </span>
                </h2>
                <div className="mt-6">
                  <ItineraryTimeline days={product.itinerary} />
                </div>
              </section>

              <section aria-labelledby="included-title" className="rounded-3xl bg-white p-6 sm:p-8">
                <h2 id="included-title" className="text-xl font-black tracking-tight text-ink">
                  포함·불포함 사항
                </h2>
                <div className="mt-5 grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <CircleCheck className="size-4 text-brand-deep" aria-hidden />
                      포함 사항
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {product.included.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-ink">
                          <Check className="mt-0.5 size-4 shrink-0 text-brand-deep" aria-hidden />
                          <span className="break-keep">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <CircleX className="size-4 text-ink-sub" aria-hidden />
                      불포함 사항
                    </h3>
                    <ul className="mt-3 space-y-2">
                      {product.excluded.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-ink-sub">
                          <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                          <span className="break-keep">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* 불포함 통신·교통비 → 계산기 상세 페이지로 연결 (일본 도시 상품만) */}
              {calcHref && (
              <section aria-labelledby="calc-link-title" className="rounded-3xl bg-brand-tint p-6 sm:p-8">
                <h2 id="calc-link-title" className="break-keep text-xl font-black tracking-tight text-brand-tint-ink">
                  통신비·현지 교통비는 따로 준비하세요
                </h2>
                <p className="mt-2 break-keep text-sm leading-relaxed text-brand-tint-ink">
                  불포함 항목 중 통신비와 현지 이동비는 계산기에서 인원별 1인 최저가를 바로 확인할 수 있어요.
                </p>
                <Link
                  href={calcHref}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-hover"
                >
                  {calcLabel}
                  <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              </section>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="mt-14">
              <h2 id="related-title" className="text-2xl font-black tracking-tight text-ink">
                함께 보면 좋은 상품
              </h2>
              <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <li key={p.id}>
                    <ProductLinkCard product={p} />
                  </li>
                ))}
              </ul>
              <Link
                href="/products"
                className="mt-6 inline-flex items-center gap-1 rounded-full text-sm font-bold text-brand-deep underline-offset-4 hover:underline"
              >
                전체 상품 보기
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </section>
          )}
        </div>
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
