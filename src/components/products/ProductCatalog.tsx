"use client";

import { useId, useMemo, useState } from "react";
import { ChevronDown, SearchX } from "lucide-react";
import { CITIES } from "@/data/japanData";
import { UPCOMING_DESTINATIONS } from "@/data/siteContent";
import { INCLUDE_OPTIONS, INHOUSE_PRODUCTS, type IncludeOptions } from "@/data/products";
import { priceRange } from "@/lib/departures";
import TogglePill from "@/components/ui/TogglePill";
import ProductLinkCard from "@/components/products/ProductLinkCard";

type SortKey = "recommended" | "priceAsc" | "priceDesc" | "shortest";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "recommended", label: "추천순" },
  { key: "priceAsc", label: "낮은 가격순" },
  { key: "priceDesc", label: "높은 가격순" },
  { key: "shortest", label: "짧은 일정순" },
];

const NO_OPTIONS: IncludeOptions = { flight: false, hotel4: false, pickup: false };

// 여행 상품 목록: 도시 탭 + 포함 조건 + 정렬 (상품 데이터 순서 = 추천순)
export default function ProductCatalog() {
  const sortId = useId();
  const [city, setCity] = useState<string>("all");
  const [options, setOptions] = useState<IncludeOptions>(NO_OPTIONS);
  const [sort, setSort] = useState<SortKey>("recommended");

  const cityTabs = [{ slug: "all", label: "전체" }, ...CITIES.map((c) => ({ slug: c.slug, label: c.name }))];
  const hasOptions = INCLUDE_OPTIONS.some((o) => options[o.key]);

  const products = useMemo(() => {
    const filtered = INHOUSE_PRODUCTS.filter(
      (p) => (city === "all" || p.citySlug === city) && INCLUDE_OPTIONS.every((o) => !options[o.key] || p.includes[o.key]),
    );
    const minPrice = (id: string) => priceRange(INHOUSE_PRODUCTS.find((p) => p.id === id)!).min;
    switch (sort) {
      case "priceAsc":
        return [...filtered].sort((a, b) => minPrice(a.id) - minPrice(b.id));
      case "priceDesc":
        return [...filtered].sort((a, b) => minPrice(b.id) - minPrice(a.id));
      case "shortest":
        return [...filtered].sort((a, b) => a.days - b.days || minPrice(a.id) - minPrice(b.id));
      default:
        return filtered;
    }
  }, [city, options, sort]);

  return (
    <>
      <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
        <fieldset>
          <legend className="text-sm font-semibold text-ink-sub">여행지</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {cityTabs.map((tab) => (
              <TogglePill key={tab.slug} pressed={city === tab.slug} onToggle={() => setCity(tab.slug)}>
                {tab.label}
              </TogglePill>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-sub">
            {UPCOMING_DESTINATIONS.map((d) => d.label).join(" · ")} 상품은 준비 중이에요.
          </p>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold text-ink-sub">포함 조건</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {INCLUDE_OPTIONS.map((o) => (
              <TogglePill
                key={o.key}
                pressed={options[o.key]}
                onToggle={() => setOptions((prev) => ({ ...prev, [o.key]: !prev[o.key] }))}
              >
                {o.label}
              </TogglePill>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <p className="text-sm text-ink-sub" aria-live="polite">
          상품 {products.length}개
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor={sortId} className="text-sm font-semibold text-ink-sub">
            정렬
          </label>
          <div className="relative">
            <select
              id={sortId}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="appearance-none rounded-full border border-line bg-white py-2 pl-4 pr-10 text-sm font-bold text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-sub"
            />
          </div>
        </div>
      </div>

      {products.length > 0 ? (
        <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <ProductLinkCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-14 text-center">
          <SearchX className="size-10 text-ink-sub" aria-hidden />
          <p className="mt-4 text-lg font-bold text-ink">조건에 맞는 상품이 없어요</p>
          <p className="mt-1 text-sm text-ink-sub">여행지나 포함 조건을 바꿔 보세요.</p>
          {(hasOptions || city !== "all") && (
            <button
              type="button"
              onClick={() => {
                setCity("all");
                setOptions(NO_OPTIONS);
              }}
              className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
            >
              조건 초기화
            </button>
          )}
        </div>
      )}
    </>
  );
}
