"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WEEKDAY_LABELS, formatDepartureDate, type Departure } from "@/lib/departures";
import { formatWon } from "@/lib/format";

interface Props {
  departures: Departure[];
  selected: string | null;
  todayIso: string | null; // null(서버 렌더)이면 지난 날짜 필터 없음
  onSelect: (date: string) => void;
}

const monthKey = (iso: string) => iso.slice(0, 7); // "2026-12"
const monthLabel = (key: string) => `${key.slice(0, 4)}년 ${Number(key.slice(5, 7))}월`;
const shortPrice = (n: number) => `${Math.round(n / 10000)}만`;

// 월별 달력: 출발 가능일마다 성인 1인 요금 표시, 지난 날짜는 선택 불가
export default function DepartureCalendar({ departures, selected, todayIso, onSelect }: Props) {
  const months = [...new Set(departures.map((d) => monthKey(d.date)))];
  const firstOpen = departures.find((d) => !todayIso || d.date >= todayIso);
  const [viewMonth, setViewMonth] = useState<string | null>(null);
  const current = viewMonth ?? (selected ? monthKey(selected) : monthKey(firstOpen?.date ?? departures[0].date));
  const monthIndex = months.indexOf(current);
  const inMonth = departures.filter((d) => monthKey(d.date) === current);
  const leadingBlanks = inMonth[0]?.weekday ?? 0;
  const monthMin = Math.min(...inMonth.map((d) => d.adultPrice));

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setViewMonth(months[monthIndex - 1])}
          disabled={monthIndex <= 0}
          aria-label="이전 달"
          className="grid size-10 place-items-center rounded-full text-ink hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <p className="font-bold text-ink" aria-live="polite">
          {monthLabel(current)}
        </p>
        <button
          type="button"
          onClick={() => setViewMonth(months[monthIndex + 1])}
          disabled={monthIndex >= months.length - 1}
          aria-label="다음 달"
          className="grid size-10 place-items-center rounded-full text-ink hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-7 text-center text-xs font-semibold text-ink-sub" aria-hidden>
        {WEEKDAY_LABELS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      <ol className="grid grid-cols-7 gap-1" aria-label={`${monthLabel(current)} 출발일`}>
        {Array.from({ length: leadingBlanks }).map((_, i) => (
          <li key={`blank-${i}`} aria-hidden />
        ))}
        {inMonth.map((d) => {
          const isPast = todayIso !== null && d.date < todayIso;
          const isSelected = selected === d.date;
          const isMonthLowest = d.adultPrice === monthMin;
          return (
            <li key={d.date}>
              <button
                type="button"
                disabled={isPast}
                aria-pressed={isSelected}
                aria-label={`${formatDepartureDate(d.date)} 출발, 성인 1인 ${formatWon(d.adultPrice)}${isPast ? ", 지난 날짜" : ""}`}
                onClick={() => onSelect(d.date)}
                className={`flex w-full flex-col items-center rounded-xl px-0.5 py-1.5 text-sm transition ${
                  isSelected
                    ? "bg-brand-deep font-bold text-white"
                    : isPast
                      ? "cursor-not-allowed text-ink-muted line-through"
                      : "text-ink hover:bg-brand-tint"
                }`}
              >
                <span className="tabular-nums">{Number(d.date.slice(8))}</span>
                {!isPast && (
                  <span
                    className={`text-[11px] leading-tight tabular-nums ${
                      isSelected ? "text-white" : isMonthLowest ? "font-bold text-brand-deep" : "text-ink-sub"
                    }`}
                  >
                    {shortPrice(d.adultPrice)}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <p className="mt-3 text-xs leading-relaxed text-ink-sub">
        날짜 아래 숫자는 성인 1인 요금(만 원)이에요. 굵게 표시된 날이 이달 최저가예요. 금·토 출발과 성수기에는 추가 요금이
        붙어요.
      </p>
    </div>
  );
}
