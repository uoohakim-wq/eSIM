"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Calculator, CarFront, Check, Lightbulb, Package, Smartphone } from "lucide-react";
import { CITIES } from "@/data/japanData";
import { HERO_BADGES, type RegionFilter } from "@/data/siteContent";
import {
  INCLUDE_OPTIONS,
  INHOUSE_ENABLED,
  INHOUSE_PRODUCTS,
  type IncludeOptions,
  type InhouseProduct,
} from "@/data/products";
import { quoteTrip, type TelecomType } from "@/lib/calc";
import { DATA_NEED_OPTIONS, DEFAULT_FILTERS, type PlanFilters } from "@/lib/esim";
import { trackEvent } from "@/lib/analytics";
import { formatWon } from "@/lib/format";
import { useScrolledPast } from "@/lib/useScrolledPast";
import CalculatorCard from "@/components/landing/CalculatorCard";
import EsimComparison from "@/components/compare/EsimComparison";
import WifiComparison from "@/components/compare/WifiComparison";
import RentalComparison from "@/components/compare/RentalComparison";
import ProductsSection from "@/components/landing/ProductsSection";
import ProductModal from "@/components/landing/ProductModal";
import MobileStickyBar, { STICKY_ACTION_CLASS } from "@/components/landing/MobileStickyBar";
import SectionDock, { type DockSection } from "@/components/site/SectionDock";

const NO_OPTIONS: IncludeOptions = { flight: false, hotel4: false, pickup: false };

interface Props {
  initialCitySlug: string;
  initialDays: number;
  hero: { eyebrow?: string; title: ReactNode; description: string };
  children?: ReactNode; // 비교 섹션 뒤에 들어갈 섹션 (메인: 가격 기준, 상세: 도시 팁)
  hasTipsSection?: boolean; // 페이지에 #tips(여행 팁·질문) 섹션이 있으면 플로팅 버튼에 포함
}

// 스크롤 이동 후 섹션 제목으로 포커스 이동 (키보드·스크린리더 사용자가 위치를 잃지 않도록)
function scrollToSection(id: string) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  const heading = document.getElementById(`${id}-title`);
  if (heading) {
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }
}

// 플로팅 섹션 이동 버튼 목록 (상단 메뉴는 페이지 이동, 페이지 안 이동은 이 버튼으로)
function dockSections(hasTips: boolean): DockSection[] {
  return [
    { id: "calculator", label: "계산기", icon: Calculator },
    { id: "esim", label: "통신 비교", icon: Smartphone },
    { id: "rental", label: "렌터카 비교", icon: CarFront },
    ...(INHOUSE_ENABLED ? [{ id: "products", label: "여행 상품", icon: Package }] : []),
    ...(hasTips ? [{ id: "tips", label: "여행 팁", icon: Lightbulb }] : []),
  ];
}

// 계산기 ↔ eSIM 비교 ↔ 렌터카 비교 ↔ 모바일 고정 바 (+ 2단계 인하우스 상품)를 하나의 상태로 연동
export default function TripPlanner({ initialCitySlug, initialDays, hero, children, hasTipsSection = false }: Props) {
  const [citySlug, setCitySlug] = useState(initialCitySlug);
  const [days, setDays] = useState(initialDays);
  const [people, setPeople] = useState(2);
  const [telecomType, setTelecomType] = useState<TelecomType>("esim");
  const [esimFilters, setEsimFilters] = useState<PlanFilters>(DEFAULT_FILTERS);

  // 공유용 주소: ?data=unlimited 처럼 데이터 조건을 미리 선택 (정적 페이지라 첫 렌더 후 적용)
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("data");
    const option = DATA_NEED_OPTIONS.find((o) => o.key === want);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL 값은 브라우저에서만 읽을 수 있음
    if (option) setEsimFilters((f) => ({ ...f, dataNeed: option.key }));
  }, []);
  const [includeOptions, setIncludeOptions] = useState<IncludeOptions>(NO_OPTIONS);
  const city = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all");
  const [selectedProduct, setSelectedProduct] = useState<InhouseProduct | null>(null);

  const dock = useMemo(() => dockSections(hasTipsSection), [hasTipsSection]);
  const calculatorRef = useRef<HTMLDivElement>(null);
  const productsHeadingRef = useRef<HTMLHeadingElement>(null);
  // 계산기 카드가 화면 위로 지나가면 모바일 고정 바 노출
  const stickyVisible = useScrolledPast(calculatorRef);

  // 계산기 eSIM 금액 = 아래 비교 목록 1위 (같은 데이터 조건) → 두 화면 숫자가 항상 일치
  const quote = useMemo(
    () => quoteTrip(city, days, people, telecomType, esimFilters.dataNeed),
    [city, days, people, telecomType, esimFilters.dataNeed],
  );

  const regionProducts = INHOUSE_PRODUCTS.filter((p) => regionFilter === "all" || p.region === regionFilter);
  const visibleProducts = regionProducts
    .filter((p) => INCLUDE_OPTIONS.every((o) => !includeOptions[o.key] || p.includes[o.key]))
    .sort((a, b) => Number(b.citySlug === citySlug) - Number(a.citySlug === citySlug));

  const changeCity = (slug: string) => {
    const next = CITIES.find((c) => c.slug === slug);
    if (!next) return;
    setCitySlug(next.slug);
  };

  // 상품 탭 → 계산기 여행지 연동 (선택 가능한 도시가 있는 지역일 때만)
  // 상품 지역 탭 (계산기 도시는 모두 일본이라 도시 연동 없음)
  const changeRegion = (filter: RegionFilter) => setRegionFilter(filter);

  const goToCompare = (section: "esim" | "rental", placement: string) => {
    trackEvent("compare_cta", { section, placement, city: city.slug, days, people });
    scrollToSection(section);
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
            className="mx-auto mt-3 max-w-4xl text-balance break-keep text-4xl font-black leading-[1.15] tracking-tight sm:text-6xl"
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
              telecomType={telecomType}
              dataNeed={esimFilters.dataNeed}
              quote={quote}
              onCityChange={changeCity}
              onDaysChange={setDays}
              onPeopleChange={setPeople}
              onTelecomTypeChange={setTelecomType}
              onCompareEsim={() => goToCompare("esim", "calculator")}
              onCompareRental={() => goToCompare("rental", "calculator")}
            />
          </div>
        </div>
      </section>

      {/* 계산기에서 고른 통신 수단에 맞춰 eSIM 또는 포켓 와이파이 비교 (데이터 조건 공유) */}
      {telecomType === "esim" ? (
        <EsimComparison
          citySlug={city.slug}
          days={days}
          people={people}
          filters={esimFilters}
          onDaysChange={setDays}
          onFiltersChange={setEsimFilters}
          onTelecomTypeChange={setTelecomType}
        />
      ) : (
        <WifiComparison
          citySlug={city.slug}
          days={days}
          people={people}
          dataNeed={esimFilters.dataNeed}
          onDaysChange={setDays}
          onPeopleChange={setPeople}
          onDataNeedChange={(dataNeed) => setEsimFilters((f) => ({ ...f, dataNeed }))}
          onTelecomTypeChange={setTelecomType}
        />
      )}

      <RentalComparison city={city} days={days} people={people} onDaysChange={setDays} onPeopleChange={setPeople} />

      {children}

      {INHOUSE_ENABLED && (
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
      )}

      <MobileStickyBar
        visible={stickyVisible}
        caption="1인 예상 최저 고정비"
        amount={`${formatWon(quote.perPerson.lowest)}~`}
        action={
          <button
            type="button"
            onClick={() => goToCompare("esim", "mobile_sticky_bar")}
            className={STICKY_ACTION_CLASS}
          >
            eSIM 비교
            <ArrowRight className="size-4" aria-hidden />
          </button>
        }
      />

      <SectionDock sections={dock} />

      {INHOUSE_ENABLED && (
        <ProductModal
          product={selectedProduct}
          people={people}
          onPeopleChange={setPeople}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
