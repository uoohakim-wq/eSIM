import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CalendarDays, Check, ChevronRight, CircleCheck, CircleX, Clock, Info, MapPin, X } from "lucide-react";
import { CITIES, DAYS_OPTIONS, SITE_NAME } from "@/data/japanData";
import { INHOUSE_ENABLED, INHOUSE_PRODUCTS, PRODUCTS_ARE_SAMPLE, getProductById } from "@/data/products";
import { formatNightsDays, formatWon } from "@/lib/format";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import IncludeFlags from "@/components/products/IncludeFlags";
import ItineraryTimeline from "@/components/products/ItineraryTimeline";
import ProductBookingPanel from "@/components/products/ProductBookingPanel";

// 상세 페이지에는 메인 섹션이 없으므로 GNB는 모두 메인(/#id)으로 이동
const LOCAL_SECTIONS = [] as const;

// 상품 목록 밖 경로는 실제 404 응답
export const dynamicParams = false;

// 2단계(인하우스) 전에는 상세 페이지를 만들지 않음 → 모든 /products/* 경로 404
export function generateStaticParams() {
  if (!INHOUSE_ENABLED) return [];
  return INHOUSE_PRODUCTS.map((p) => ({ productId: p.id }));
}

type Params = Promise<{ productId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) return {};

  return {
    title: `${product.title} | 1인 ${formatWon(product.pricePerPerson)}~ | ${SITE_NAME}`,
    description: `${product.summary}. 일차별 일정, 포함·불포함 사항, 인원별 총액을 한 번에 확인하세요.`,
    alternates: {
      canonical: `/products/${product.id}`,
    },
    // 샘플 상품은 검색 노출 제외 (링크는 따라가도록 follow 유지)
    ...(PRODUCTS_ARE_SAMPLE && { robots: { index: false, follow: true } }),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) notFound();

  const city = CITIES.find((c) => c.slug === product.citySlug);
  const calcHref = city && DAYS_OPTIONS.includes(product.days) ? `/${city.slug}/${product.days}days` : "/#calculator";
  const calcLabel = city ? `${city.name} ${formatNightsDays(product.days)} 통신·교통비 계산하기` : "통신·교통비 계산하기";

  const others = INHOUSE_PRODUCTS.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.citySlug === product.citySlug),
    ...others.filter((p) => p.citySlug !== product.citySlug && p.region === product.region),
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
          <nav aria-label="현재 위치">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-sub">
              <li>
                <Link href="/" className="rounded hover:text-ink hover:underline">
                  홈
                </Link>
              </li>
              <li className="flex items-center gap-1">
                <ChevronRight className="size-4" aria-hidden />
                <Link href="/#products" className="rounded hover:text-ink hover:underline">
                  여행 상품
                </Link>
              </li>
              <li aria-current="page" className="flex items-center gap-1 font-semibold text-ink">
                <ChevronRight className="size-4 text-ink-sub" aria-hidden />
                {product.cityLabel} {product.nights}박 {product.days}일
              </li>
            </ol>
          </nav>

          {PRODUCTS_ARE_SAMPLE && (
            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink-sub">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              화면 구성을 위한 샘플 상품이에요. 실제 판매 상품으로 교체 전까지 일정·가격·포함 사항은 예시입니다.
            </p>
          )}

          {/* 모바일: 상품 요약 → 가격 카드 → 상세 순서 / 데스크톱: 우측 가격 카드 고정 */}
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
            <header className="rounded-3xl bg-white p-6 sm:p-8">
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
            </header>

            <aside aria-label="가격·예약 문의" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <div className="lg:sticky lg:top-24">
                <ProductBookingPanel product={product} />
              </div>
            </aside>

            <div className="space-y-6 lg:col-start-1 lg:row-start-2">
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

              {/* 불포함 통신·교통비 → 계산기 상세 페이지로 연결 (내부 링크) */}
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
            </div>
          </div>

          {related.length > 0 && (
            <section aria-labelledby="related-title" className="mt-14">
              <h2 id="related-title" className="text-2xl font-black tracking-tight text-ink">
                함께 보면 좋은 상품
              </h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/products/${p.id}`}
                      className="flex h-full flex-col rounded-3xl border border-line bg-white p-5 transition hover:border-brand"
                    >
                      <span className="text-sm font-bold text-brand-deep">
                        {p.cityLabel} · {p.nights}박 {p.days}일
                      </span>
                      <span className="mt-1 break-keep font-bold leading-snug text-ink">{p.title}</span>
                      <span className="mt-auto pt-4 text-lg font-black tabular-nums text-ink">
                        1인 {formatWon(p.pricePerPerson)}~
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
