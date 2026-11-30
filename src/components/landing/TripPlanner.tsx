"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { CITIES } from "@/data/japanData";
import { HERO_BADGES, type RegionFilter } from "@/data/siteContent";
import {
  INCLUDE_OPTIONS,
  INHOUSE_PRODUCTS,
  type IncludeOptionKey,
  type IncludeOptions,
  type InhouseProduct,
} from "@/data/products";
import { quoteTrip } from "@/lib/calc";
import { trackEvent } from "@/lib/analytics";
import { formatWon } from "@/lib/format";
import { useScrolledPast } from "@/lib/useScrolledPast";
import CalculatorCard from "@/components/landing/CalculatorCard";
import ProductsSection from "@/components/landing/ProductsSection";
import ProductModal from "@/components/landing/ProductModal";
import MobileStickyBar, { STICKY_ACTION_CLASS } from "@/components/landing/MobileStickyBar";

const NO_OPTIONS: IncludeOptions = { flight: false, hotel4: false, pickup: false };

interface Props {
  initialCitySlug: string;
  initialDays: number;
  hero: { eyebrow?: string; title: ReactNode; description: string };
  children?: ReactNode; // 계산기와 상품 섹션 사이에 들어갈 섹션 (메인: 회사 소개, 상세: 도시 팁)
}

// 계산기 ↔ 상품 필터 ↔ 모달 금액 ↔ 모바일 고정 바를 하나의 상태로 연동
export default function TripPlanner({ initialCitySlug, initialDays, hero, children }: Props) {
  const [citySlug, setCitySlug] = useState(initialCitySlug);
  const [days, setDays] = useState(initialDays);
  const [people, setPeople] = useState(2);
  const [noEsimSupport, setNoEsimSupport] = useState(false);
  const [includeOptions, setIncludeOptions] = useState<IncludeOptions>(NO_OPTIONS);
  const city = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];
  const [regionFilter, setRegionFilter] = useState<RegionFilter>(city.region);
  const [selectedProduct, setSelectedProduct] = useState<InhouseProduct | null>(null);

  const calculatorRef = useRef<HTMLDivElement>(null);
  const productsHeadingRef = useRef<HTMLHeadingElement>(null);
  // 계산기 카드가 화면 위로 지나가면 모바일 고정 바 노출
  const stickyVisible = useScrolledPast(calculatorRef);

  const quote = useMemo(() => quoteTrip(city, days, people, noEsimSupport), [city, days, people, noEsimSupport]);

  const regionProducts = INHOUSE_PRODUCTS.filter((p) => regionFilter === "all" || p.region === regionFilter);
  const visibleProducts = regionProducts
    .filter((p) => INCLUDE_OPTIONS.every((o) => !includeOptions[o.key] || p.includes[o.key]))
    .sort((a, b) => Number(b.citySlug === citySlug) - Number(a.citySlug === citySlug));

  const changeCity = (slug: string) => {
    const next = CITIES.find((c) => c.slug === slug);
    if (!next) return;
    setCitySlug(next.slug);
    setRegionFilter(next.region);
  };

  // 상품 탭 → 계산기 여행지 연동 (선택 가능한 도시가 있는 지역일 때만)
  const changeRegion = (filter: RegionFilter) => {
    setRegionFilter(filter);
    if (filter === "all" || city.region === filter) return;
    const firstCity = CITIES.find((c) => c.region === filter);
    if (firstCity) setCitySlug(firstCity.slug);
  };

  const goToProducts = (placement: string) => {
    setRegionFilter(city.region);
    trackEvent("inhouse_click", { type: "product_cta", placement, city: city.slug, days, people });
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("products")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    productsHeadingRef.current?.focus({ preventScroll: true });
  };

  const openProduct = (product: InhouseProduct) => {
    trackEvent("inhouse_click", { type: "product_open", product_id: product.id, people });
    setSelectedProduct(product);
  };

  return (
    <>
      {/* Wise 환율계산기형 히어로: 진한 초록 밴드 중앙 카피 + 밴드에 걸친 중앙 계산기 카드 */}
      <section id="calculator" aria-labelledby="hero-title" className="bg-white">
        {/* 초록 밴드: 텍스트 아래 여백(pb)을 카드가 음수 마진으로 덮어, 문구 길이와 무관하게 카드 상단이 밴드에 걸침 */}
        <div className="bg-brand-deep px-4 pb-56 pt-14 text-center text-white sm:px-6 sm:pt-20">
          {hero.eyebrow && <p className="text-sm font-bold text-white/90">{hero.eyebrow}</p>}
          <h1
            id="hero-title"
            className="mx-auto mt-3 max-w-4xl break-keep text-4xl font-black leading-[1.15] tracking-tight sm:text-6xl"
          >
            {hero.title}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl break-keep text-lg leading-relaxed text-white/90">{hero.description}</p>
          <ul className="mt-8 flex flex-wrap justify-center gap-2">
            {HERO_BADGES.map((badge) => (
              <li
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-4 py-2 text-sm font-bold text-brand-tint-ink"
              >
                <Check className="size-4" aria-hidden />
                {badge}
              </li>
            ))}
          </ul>
        </div>

        <div className="-mt-44 px-4 pb-16 sm:px-6 sm:pb-20">
          <div ref={calculatorRef} className="mx-auto max-w-xl">
            <CalculatorCard
              city={city}
              days={days}
              people={people}
              noEsimSupport={noEsimSupport}
              includeOptions={includeOptions}
              quote={quote}
              onCityChange={changeCity}
              onDaysChange={setDays}
              onPeopleChange={setPeople}
              onToggleEsim={() => setNoEsimSupport((v) => !v)}
              onToggleOption={(key: IncludeOptionKey) => setIncludeOptions((prev) => ({ ...prev, [key]: !prev[key] }))}
              onProductsCta={() => goToProducts("calculator")}
            />
          </div>
        </div>
      </section>

      {children}

      <ProductsSection
        headingRef={productsHeadingRef}
        regionFilter={regionFilter}
        onRegionChange={changeRegion}
        products={visibleProducts}
        regionHasProducts={regionProducts.length > 0}
        selectedCitySlug={citySlug}
        includeOptions={includeOptions}
        onResetOptions={() => setIncludeOptions(NO_OPTIONS)}
        onOpenProduct={openProduct}
      />

      <MobileStickyBar
        visible={stickyVisible}
        caption="1인 예상 최저 고정비"
        amount={`${formatWon(quote.perPerson.lowest)}~`}
        action={
          <button type="button" onClick={() => goToProducts("mobile_sticky_bar")} className={STICKY_ACTION_CLASS}>
            상품 보기
            <ArrowRight className="size-4" aria-hidden />
          </button>
        }
      />

      <ProductModal
        product={selectedProduct}
        people={people}
        onPeopleChange={setPeople}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
}
