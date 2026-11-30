"use client";

import type { Ref } from "react";
import Link from "next/link";
import { ArrowRight, BedDouble, Car, MapPin, Plane, SearchX } from "lucide-react";
import { REGION_FILTERS, type RegionFilter } from "@/data/siteContent";
import { INCLUDE_OPTIONS, PRODUCTS_ARE_SAMPLE, type IncludeOptions, type InhouseProduct } from "@/data/products";
import { formatManWon, formatWon } from "@/lib/format";

interface Props {
  headingRef: Ref<HTMLHeadingElement>;
  regionFilter: RegionFilter;
  onRegionChange: (filter: RegionFilter) => void;
  products: InhouseProduct[];
  regionHasProducts: boolean;
  selectedCitySlug: string;
  includeOptions: IncludeOptions;
  onResetOptions: () => void;
  onOpenProduct: (product: InhouseProduct) => void;
}

function ProductCard({
  product,
  isSelectedCity,
  onOpen,
}: {
  product: InhouseProduct;
  isSelectedCity: boolean;
  onOpen: () => void;
}) {
  const saving = product.marketPricePerPerson - product.pricePerPerson;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5 transition hover:-translate-y-0.5 hover:border-brand focus-within:border-brand">
      {/* 썸네일: 외부 이미지 의존 없이 타이포그래피형으로 구성 (이미지 실패·비율 문제 없음) */}
      <div className="relative flex aspect-[16/10] flex-col justify-between bg-brand-tint p-5">
        <div className="flex items-start justify-between gap-2">
          <span className="rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
            타사 대비 {formatManWon(saving)} 절약
          </span>
          {PRODUCTS_ARE_SAMPLE && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink-sub">샘플</span>
          )}
        </div>
        <div className="text-brand-tint-ink">
          <p className="flex items-center gap-1 text-sm font-bold">
            <MapPin className="size-4" aria-hidden />
            {product.cityLabel}
          </p>
          <p className="mt-1 text-3xl font-black tracking-tight">
            {product.nights}박 {product.days}일
          </p>
          <p className="mt-2 flex gap-2" aria-hidden>
            {product.includes.flight && <Plane className="size-5" />}
            {product.includes.hotel4 && <BedDouble className="size-5" />}
            {product.includes.pickup && <Car className="size-5" />}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {isSelectedCity && (
          <span className="mb-2 self-start rounded-full border border-brand px-2.5 py-0.5 text-xs font-bold text-brand-deep">
            계산기 선택 도시
          </span>
        )}
        <h3 className="text-lg font-bold leading-snug text-ink">
          {/* 카드 전체를 클릭 영역으로 확장 (stretched button) */}
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-brand"
          >
            {product.title}
          </button>
        </h3>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {product.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-tint-ink">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-5">
          <div>
            <p className="text-sm tabular-nums text-ink-muted line-through">시중가 1인 {formatWon(product.marketPricePerPerson)}</p>
            <p className="text-xl font-black tabular-nums text-ink">1인 {formatWon(product.pricePerPerson)}~</p>
          </div>
          {/* 카드 클릭(빠른 보기 모달)과 별개로 상세 페이지로 가는 실제 링크 — 오버레이 위로 올림 */}
          <Link
            href={`/products/${product.id}`}
            className="relative z-10 inline-flex items-center gap-1 rounded-full py-1 text-sm font-bold text-brand-deep underline-offset-4 hover:underline"
          >
            <span className="sr-only">{product.title} </span>
            상세 일정
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProductsSection({
  headingRef,
  regionFilter,
  onRegionChange,
  products,
  regionHasProducts,
  selectedCitySlug,
  includeOptions,
  onResetOptions,
  onOpenProduct,
}: Props) {
  const activeOptions = INCLUDE_OPTIONS.filter((o) => includeOptions[o.key]);

  return (
    <section id="products" aria-labelledby="products-title" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="products-title"
              ref={headingRef}
              tabIndex={-1}
              className="text-3xl font-black tracking-tight text-ink focus:outline-none sm:text-4xl"
            >
              직계약 인하우스 여행 상품
            </h2>
            <p className="mt-3 text-ink-sub">계산기에서 고른 여행지·인원 기준으로 바로 비교해 보세요.</p>
          </div>
          <div role="group" aria-label="여행지 필터" className="flex flex-wrap gap-2">
            {REGION_FILTERS.map((filter) => {
              const active = regionFilter === filter.key;
              return (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onRegionChange(filter.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? "border-brand bg-brand font-bold text-white"
                      : "border-line bg-white font-semibold text-ink-sub hover:border-brand hover:text-ink"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeOptions.length > 0 && (
          <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-ink-sub">
            <span>포함 조건:</span>
            {activeOptions.map((o) => (
              <span key={o.key} className="rounded-full bg-brand-tint px-3 py-1 font-bold text-brand-tint-ink">
                {o.label}
              </span>
            ))}
            <button
              type="button"
              onClick={onResetOptions}
              className="rounded-full px-2 py-1 font-semibold text-ink underline underline-offset-4 hover:text-brand-deep"
            >
              조건 초기화
            </button>
          </p>
        )}

        {PRODUCTS_ARE_SAMPLE && (
          <p className="mt-4 text-sm text-ink-sub">※ 아래 상품은 화면 구성을 위한 샘플이며 실제 판매 상품이 아닙니다.</p>
        )}

        {products.length > 0 ? (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <li key={product.id}>
                <ProductCard
                  product={product}
                  isSelectedCity={product.citySlug === selectedCitySlug}
                  onOpen={() => onOpenProduct(product)}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
            <SearchX className="size-10 text-ink-sub" aria-hidden />
            {regionHasProducts ? (
              <>
                <p className="mt-4 text-lg font-bold text-ink">선택한 포함 조건에 맞는 상품이 없어요</p>
                <p className="mt-1 text-sm text-ink-sub">조건을 줄이면 더 많은 상품을 볼 수 있어요.</p>
                <button
                  type="button"
                  onClick={onResetOptions}
                  className="mt-6 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
                >
                  조건 초기화
                </button>
              </>
            ) : (
              <>
                <p className="mt-4 text-lg font-bold text-ink">준비 중인 여행지예요</p>
                <p className="mt-1 text-sm text-ink-sub">지금은 일본 5개 도시 상품을 먼저 만나보실 수 있어요.</p>
                <button
                  type="button"
                  onClick={() => onRegionChange("japan")}
                  className="mt-6 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
                >
                  일본 상품 보기
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
