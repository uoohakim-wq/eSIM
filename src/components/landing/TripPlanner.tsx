"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Calculator, Check, Lightbulb, Package, Smartphone, TrainFront } from "lucide-react";
import { CITIES, TRIP_LIMITS } from "@/data/japanData";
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
import { addDaysIso } from "@/lib/departures";
import { parseIntInRange, useTodayIso } from "@/lib/useClientValue";
import CalculatorCard from "@/components/landing/CalculatorCard";
import EsimComparison from "@/components/compare/EsimComparison";
import WifiComparison from "@/components/compare/WifiComparison";
import RentalComparison from "@/components/compare/RentalComparison";
import ProductsSection from "@/components/landing/ProductsSection";
import ProductModal from "@/components/landing/ProductModal";
import SectionDock, { type DockSection } from "@/components/site/SectionDock";
import type { SearchPhase } from "@/components/compare/SearchGate";

const NO_OPTIONS: IncludeOptions = { flight: false, hotel4: false, pickup: false };

interface Props {
  initialCitySlug: string;
  initialDays: number;
  hero: { eyebrow?: string; title: ReactNode; description: string };
  children?: ReactNode; // 비교 섹션 뒤에 들어갈 섹션 (메인: 가격 기준, 상세: 도시 팁)
  hasTipsSection?: boolean; // 페이지에 #tips(여행 팁·질문) 섹션이 있으면 플로팅 버튼에 포함
}

type CompareSection = "esim" | "rental";
const SEARCH_DELAY_MS = 2200; // 조회 중 표시 시간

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
    { id: "calculator", label: "여행 조건", icon: Calculator },
    { id: "esim", label: "통신", icon: Smartphone },
    { id: "rental", label: "현지 이동", icon: TrainFront },
    ...(INHOUSE_ENABLED ? [{ id: "products", label: "여행 상품", icon: Package }] : []),
    ...(hasTips ? [{ id: "tips", label: "여행 팁", icon: Lightbulb }] : []),
  ];
}

// 계산기 ↔ eSIM 비교 ↔ 렌터카 비교 ↔ 모바일 고정 바 (+ 2단계 인하우스 상품)를 하나의 상태로 연동
export default function TripPlanner({ initialCitySlug, initialDays, hero, children, hasTipsSection = false }: Props) {
  const [citySlug, setCitySlug] = useState(initialCitySlug);
  const [days, setDays] = useState(initialDays);
  // 가는 날: 고르기 전에는 오늘 + 2주를 기본값으로 (오늘 날짜는 하이드레이션 후에 알 수 있음)
  const today = useTodayIso();
  const [pickedStart, setPickedStart] = useState<string | null>(null);
  const startDate = pickedStart ?? (today ? addDaysIso(today, 14) : null);
  const [people, setPeople] = useState(2);
  const [telecomType, setTelecomType] = useState<TelecomType>("esim");
  const [esimFilters, setEsimFilters] = useState<PlanFilters>(DEFAULT_FILTERS);

  // 공유 주소로 조건 복원: ?city=osaka&days=4&start=2027-01-13&people=3&data=daily2&telecom=wifi
  // (정적 페이지라 첫 렌더 후 적용. 잘못된 값·지난 날짜는 무시)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    /* eslint-disable react-hooks/set-state-in-effect -- URL 값은 브라우저에서만 읽을 수 있음 */
    const option = DATA_NEED_OPTIONS.find((o) => o.key === q.get("data"));
    if (option) setEsimFilters((f) => ({ ...f, dataNeed: option.key }));
    const sharedCity = CITIES.find((c) => c.slug === q.get("city"));
    if (sharedCity) setCitySlug(sharedCity.slug);
    const sharedDays = parseIntInRange(q.get("days"), TRIP_LIMITS.minDays, TRIP_LIMITS.maxDays);
    if (sharedDays) setDays(sharedDays);
    const sharedPeople = parseIntInRange(q.get("people"), TRIP_LIMITS.minPeople, TRIP_LIMITS.maxPeople);
    if (sharedPeople) setPeople(sharedPeople);
    const start = q.get("start");
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const todayIso = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    if (start && /^\d{4}-\d{2}-\d{2}$/.test(start) && !Number.isNaN(Date.parse(start)) && start >= todayIso) {
      setPickedStart(start);
    }
    const telecom = q.get("telecom");
    if (telecom === "esim" || telecom === "wifi") setTelecomType(telecom);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // 지금 조건을 담은 공유 주소 (현재 페이지 경로 기준)
  const shareUrl = () => {
    const q = new URLSearchParams({ city: citySlug, days: String(days), people: String(people), data: esimFilters.dataNeed });
    if (pickedStart) q.set("start", pickedStart);
    if (telecomType !== "esim") q.set("telecom", telecomType);
    return `${window.location.origin}${window.location.pathname}?${q.toString()}`;
  };
  const [includeOptions, setIncludeOptions] = useState<IncludeOptions>(NO_OPTIONS);
  const city = CITIES.find((c) => c.slug === citySlug) ?? CITIES[0];
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("all");
  const [selectedProduct, setSelectedProduct] = useState<InhouseProduct | null>(null);

  const dock = useMemo(() => dockSections(hasTipsSection), [hasTipsSection]);
  const productsHeadingRef = useRef<HTMLHeadingElement>(null);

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

  // ── 조회하기: 처음 한 번은 2초 남짓 비교 중 표시(그 아래 광고 자리) 뒤 결과를 펼침. 이후 조건 변경은 바로 반영 ──
  const [phase, setPhase] = useState<Record<CompareSection, SearchPhase>>({ esim: "idle", rental: "idle" });
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // 주소로 바로 들어오거나(#esim·#rental·?data=) 플로팅 버튼으로 이동하면 기다림 없이 결과 표시
  // (공유 링크·쿠팡 심사 주소가 바로 결과를 보여주도록)
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      const hasData = new URLSearchParams(window.location.search).has("data");
      setPhase((p) => ({
        esim: hash === "#esim" || hasData ? "ready" : p.esim,
        rental: hash === "#rental" ? "ready" : p.rental,
      }));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const search = (section: CompareSection, placement: string) => {
    trackEvent("compare_search", { section, placement, city: city.slug, days, people });
    scrollToSection(section);
    if (phase[section] !== "idle") return;
    setPhase((p) => ({ ...p, [section]: "loading" }));
    timers.current.push(window.setTimeout(() => setPhase((p) => ({ ...p, [section]: "ready" })), SEARCH_DELAY_MS));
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
          <div className="mx-auto max-w-xl">
            <CalculatorCard
              city={city}
              days={days}
              people={people}
              phase={phase}
              startDate={startDate}
              minDate={today}
              onCityChange={changeCity}
              onStartDateChange={setPickedStart}
              onDaysChange={setDays}
              onPeopleChange={setPeople}
              onSearch={(section) => search(section, "calculator")}
              getShareUrl={shareUrl}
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
          roamingPerPerson={quote.telecom.roaming.perPerson}
          onFiltersChange={setEsimFilters}
          onTelecomTypeChange={setTelecomType}
          phase={phase.esim}
          onSearch={() => search("esim", "section")}
        />
      ) : (
        <WifiComparison
          citySlug={city.slug}
          days={days}
          people={people}
          dataNeed={esimFilters.dataNeed}
          roamingPerPerson={quote.telecom.roaming.perPerson}
          onDataNeedChange={(dataNeed) => setEsimFilters((f) => ({ ...f, dataNeed }))}
          onTelecomTypeChange={setTelecomType}
          phase={phase.esim}
          onSearch={() => search("esim", "section")}
        />
      )}

      <RentalComparison
        city={city}
        days={days}
        people={people}
        startDate={startDate}
        transport={quote.transport}
        phase={phase.rental}
        onSearch={() => search("rental", "section")}
      />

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
