"use client";

import { useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { TRIP_LIMITS } from "@/data/japanData";
import { CANCELLATION_NOTICE, PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { formatDepartureDate, getDepartures, priceRange, tripTotal } from "@/lib/departures";
import { formatWon } from "@/lib/format";
import { parseIntInRange, useQueryParam, useTodayIso } from "@/lib/useClientValue";
import { useScrolledPast } from "@/lib/useScrolledPast";
import Stepper from "@/components/ui/Stepper";
import MobileStickyBar, { STICKY_ACTION_CLASS } from "@/components/landing/MobileStickyBar";
import TripPriceSummary from "@/components/products/TripPriceSummary";

export const MAX_CHILDREN = 4;
const DEFAULT_ADULTS = 2;

export function bookingHref(productId: string, date: string | null, adults: number, children: number) {
  const params = new URLSearchParams({ adults: String(adults), children: String(children) });
  if (date) params.set("date", date);
  return `/products/${productId}/booking?${params.toString()}`;
}

// 상세 페이지 가격 카드: 출발일·성인·아동 선택 → 정확한 총액 → 예약 신청 페이지로
export default function ProductBookingPanel({ product }: { product: InhouseProduct }) {
  const dateId = useId();
  const departures = useMemo(() => getDepartures(product), [product]);
  const range = useMemo(() => priceRange(product), [product]);
  const todayIso = useTodayIso();

  // 빠른 보기 창에서 넘어온 ?people= 값은 성인 인원으로 사용
  const urlAdults = parseIntInRange(useQueryParam("people"), TRIP_LIMITS.minPeople, TRIP_LIMITS.maxPeople);
  const [adultsChoice, setAdults] = useState<number | null>(null);
  const [children, setChildren] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const adults = adultsChoice ?? urlAdults ?? DEFAULT_ADULTS;

  const departure = departures.find((d) => d.date === date) ?? null;
  const total = departure ? tripTotal(product, departure, adults, children).total : null;

  const cardRef = useRef<HTMLDivElement>(null);
  const stickyVisible = useScrolledPast(cardRef);

  const months = [...new Set(departures.map((d) => d.date.slice(0, 7)))];
  const href = bookingHref(product.id, date, adults, children);

  return (
    <>
      <div ref={cardRef} className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5">
        <div className="bg-brand-deep p-6 text-white">
          <p className="text-sm font-semibold text-white/90">
            {departure ? `${formatDepartureDate(departure.date)} 출발 · 성인 1인` : "성인 1인 · 출발일별 요금"}
          </p>
          <p className="mt-1 text-3xl font-black tracking-tight tabular-nums">
            {departure ? formatWon(departure.adultPrice) : `${formatWon(range.min)}~`}
          </p>
          {product.marketPricePerPerson !== null && (
            <p className="mt-1 text-sm tabular-nums text-white/90">
              시중가 <span className="line-through">{formatWon(product.marketPricePerPerson)}</span> (평일·비수기 기준)
            </p>
          )}
        </div>

        <div className="space-y-5 p-6">
          <div>
            <label htmlFor={dateId} className="text-sm font-semibold text-ink-sub">
              출발일
            </label>
            <div className="relative mt-2">
              <select
                id={dateId}
                value={date ?? ""}
                onChange={(e) => setDate(e.target.value || null)}
                className="w-full appearance-none rounded-2xl border border-line bg-white py-3 pl-4 pr-11 text-base font-bold text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              >
                <option value="">출발일 선택</option>
                {months.map((m) => (
                  <optgroup key={m} label={`${m.slice(0, 4)}년 ${Number(m.slice(5))}월`}>
                    {departures
                      .filter((d) => d.date.startsWith(m))
                      .map((d) => {
                        const isPast = todayIso !== null && d.date < todayIso;
                        return (
                          <option key={d.date} value={d.date} disabled={isPast}>
                            {formatDepartureDate(d.date)} · {formatWon(d.adultPrice)}
                            {isPast ? " (지난 날짜)" : ""}
                          </option>
                        );
                      })}
                  </optgroup>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink-sub"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <Stepper
              label="성인"
              value={adults}
              valueText={`${adults}명`}
              min={TRIP_LIMITS.minPeople}
              max={TRIP_LIMITS.maxPeople}
              onChange={setAdults}
              decreaseLabel="성인 줄이기"
              increaseLabel="성인 늘리기"
            />
            <Stepper
              label="아동 (만 2~11세)"
              value={children}
              valueText={`${children}명`}
              min={0}
              max={MAX_CHILDREN}
              onChange={setChildren}
              decreaseLabel="아동 줄이기"
              increaseLabel="아동 늘리기"
            />
          </div>

          <TripPriceSummary product={product} departure={departure} adults={adults} kids={children} />

          <Link
            href={href}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-hover"
          >
            {departure ? "예약 신청하기" : "달력에서 출발일 고르기"}
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </Link>

          <p className="text-xs leading-relaxed text-ink-sub">
            예약금은 일정·좌석 확정 후 안내드리며, 이 사이트에서는 결제가 진행되지 않아요. {CANCELLATION_NOTICE}
          </p>
          {PRODUCTS_ARE_SAMPLE && (
            <p className="text-xs text-ink-sub">※ 샘플 상품입니다. 출발일·가격·포함 사항은 예시예요.</p>
          )}
        </div>
      </div>

      <MobileStickyBar
        visible={stickyVisible}
        caption={departure ? `${formatDepartureDate(departure.date)} · ${adults + children}명` : "성인 1인"}
        amount={total !== null ? formatWon(total) : `${formatWon(range.min)}~`}
        action={
          <Link href={href} className={STICKY_ACTION_CLASS}>
            {departure ? "예약 신청" : "출발일 고르기"}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      />
    </>
  );
}
