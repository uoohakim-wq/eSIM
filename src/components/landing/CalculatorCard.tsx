"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { CalendarDays, Check, ChevronDown, Search, Share2, Smartphone, TrainFront } from "lucide-react";
import { CITIES, TRIP_LIMITS, type CityData } from "@/data/japanData";
import { UPCOMING_DESTINATIONS } from "@/data/siteContent";
import type { SearchPhase } from "@/components/compare/SearchGate";
import { formatNightsDays } from "@/lib/format";
import { addDaysIso, diffDaysIso, formatDepartureDate } from "@/lib/departures";
import Stepper from "@/components/ui/Stepper";
import { trackEvent } from "@/lib/analytics";

interface Props {
  city: CityData;
  days: number;
  people: number;
  phase: Record<"esim" | "rental", SearchPhase>; // 아래 영역 조회 상태 (버튼 문구용)
  startDate: string | null; // 가는 날 YYYY-MM-DD (오늘 날짜를 알기 전 서버 렌더에서는 null)
  minDate: string | null; // 오늘
  onCityChange: (slug: string) => void;
  onStartDateChange: (iso: string) => void;
  onDaysChange: (days: number) => void;
  onPeopleChange: (people: number) => void;
  onSearch: (section: "esim" | "rental") => void;
  getShareUrl: () => string; // 지금 조건을 담은 공유 주소
}

type ShareState = "idle" | "copied" | "failed";

// 조건 공유: 휴대폰은 기본 공유 창, 안 되면 주소 복사. 복사도 막히면 주소를 보여 줘 직접 복사하게 함
function ShareConditions({ city, days, people, getShareUrl }: { city: CityData; days: number; people: number; getShareUrl: () => string }) {
  const urlId = useId();
  const [state, setState] = useState<ShareState>("idle");
  const [url, setUrl] = useState("");
  // '복사했어요'는 잠깐만 보여 주고 원래 문구로
  useEffect(() => {
    if (state !== "copied") return;
    const t = window.setTimeout(() => setState("idle"), 2500);
    return () => window.clearTimeout(t);
  }, [state]);

  const share = async () => {
    const link = getShareUrl();
    setUrl(link);
    const params = { city: city.slug, days, people };
    // 공유 창은 휴대폰(터치)에서만. PC는 바로 주소 복사
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "새로트래블 여행 경비 비교", text: `${city.name} ${formatNightsDays(days)} · ${people}명 조건`, url: link });
        trackEvent("share_click", { ...params, method: "web_share" });
        setState("idle");
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return; // 사용자가 공유 창을 닫음
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      trackEvent("share_click", { ...params, method: "clipboard" });
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="mt-4 text-center">
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink-sub hover:bg-surface-alt hover:text-ink"
      >
        {state === "copied" ? <Check className="size-4 text-brand-deep" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
        {state === "copied" ? "링크를 복사했어요" : "이 조건 공유하기"}
      </button>
      <p aria-live="polite" className="sr-only">
        {state === "copied" ? "공유 링크를 복사했어요" : ""}
      </p>
      {state === "failed" && (
        <div className="mt-2 text-left">
          <label htmlFor={urlId} className="text-xs text-ink-sub">
            자동 복사가 안 돼요. 아래 주소를 길게 눌러 복사하세요.
          </label>
          <input
            id={urlId}
            readOnly
            value={url}
            onFocus={(e) => e.currentTarget.select()}
            className="mt-1 w-full rounded-xl border border-line bg-surface-alt px-3 py-2 text-xs text-ink"
          />
        </div>
      )}
    </div>
  );
}

// 날짜 칸: 화면에는 "12월 24일 (목)"처럼 보여주고, 투명한 기본 날짜 입력을 위에 겹쳐 휴대폰·PC 기본 달력을 그대로 씀
function DateField({
  id,
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string | null;
  min?: string;
  max?: string;
  disabled?: boolean;
  onChange: (iso: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-xs text-ink-sub">
        {label}
      </label>
      <div className="relative mt-1 flex items-center justify-between gap-2 rounded-2xl border border-line bg-white px-3 py-3 has-[:focus-visible]:border-brand has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-brand has-[:disabled]:opacity-50">
        <span className="break-keep text-base font-bold text-ink">{value ? formatDepartureDate(value) : "날짜 선택"}</span>
        <CalendarDays className="size-5 shrink-0 text-ink-sub" aria-hidden />
        <input
          id={id}
          type="date"
          value={value ?? ""}
          min={min}
          max={max}
          disabled={disabled}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          onClick={(e) => {
            // PC 브라우저도 칸 어디를 눌러도 달력이 열리도록
            try {
              e.currentTarget.showPicker?.();
            } catch {
              // showPicker 미지원 브라우저는 기본 동작
            }
          }}
          className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>
    </div>
  );
}

const SEARCH_LABEL: Record<SearchPhase, string> = { idle: "조회하기", loading: "조회 중…", ready: "결과 보기" };

// 아래 영역 조회 버튼: 영역 이름 + 설명, 오른쪽에 '조회하기'
function SearchButton({ icon, label, sub, phase, onClick }: { icon: ReactNode; label: string; sub: string; phase: SearchPhase; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} ${SEARCH_LABEL[phase]}`}
      className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left transition hover:border-brand hover:bg-brand-tint"
    >
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-tint text-brand-deep">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-keep font-bold text-ink">{label}</span>
        <span className="block break-keep text-sm text-ink-sub">{sub}</span>
      </span>
      <span
        aria-hidden
        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-sm font-bold ${
          phase === "ready" ? "border border-brand text-brand-deep" : "bg-brand text-white group-hover:bg-brand-hover"
        }`}
      >
        {phase === "idle" && <Search className="size-4" />}
        {SEARCH_LABEL[phase]}
      </span>
    </button>
  );
}

// 여행 조건(여행지·인원·일정)은 이 카드에서만 입력 → 아래 통신·이동 영역이 모두 이 값을 따름
export default function CalculatorCard({
  city,
  days,
  people,
  phase,
  startDate,
  minDate,
  onCityChange,
  onStartDateChange,
  onDaysChange,
  onPeopleChange,
  onSearch,
  getShareUrl,
}: Props) {
  const destinationId = useId();
  const startId = useId();
  const endId = useId();
  const endDate = startDate ? addDaysIso(startDate, days - 1) : null;

  // 오는 날을 고르면 일정(일수)이 바뀜. 비교 가능한 범위(2~14일)로 맞춤
  const changeEnd = (iso: string) => {
    if (!startDate || !iso) return;
    const next = diffDaysIso(startDate, iso) + 1;
    onDaysChange(Math.min(TRIP_LIMITS.maxDays, Math.max(TRIP_LIMITS.minDays, next)));
  };

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-xl shadow-black/5 sm:p-7">
      <div className="space-y-5">
        <div>
          <label htmlFor={destinationId} className="text-sm font-semibold text-ink-sub">
            여행지
          </label>
          <div className="relative mt-2">
            <select
              id={destinationId}
              value={city.slug}
              onChange={(e) => onCityChange(e.target.value)}
              className="w-full appearance-none rounded-2xl border border-line bg-white py-3.5 pl-4 pr-11 text-base font-bold text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            >
              <optgroup label="일본">
                {CITIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.flag} {c.countryName} {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="준비 중">
                {UPCOMING_DESTINATIONS.map((d) => (
                  <option key={d.region} value={`upcoming-${d.region}`} disabled>
                    {d.flag} {d.label} (준비 중)
                  </option>
                ))}
              </optgroup>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink-sub" />
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold text-ink-sub">
            일정 <span className="font-bold text-ink">· {formatNightsDays(days)}</span>
          </legend>
          {/* 좁은 화면은 위아래로: 날짜·요일이 잘리지 않게 */}
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <DateField id={startId} label="가는 날" value={startDate} min={minDate ?? undefined} onChange={onStartDateChange} />
            <DateField
              id={endId}
              label="오는 날"
              value={endDate}
              min={startDate ? addDaysIso(startDate, TRIP_LIMITS.minDays - 1) : undefined}
              max={startDate ? addDaysIso(startDate, TRIP_LIMITS.maxDays - 1) : undefined}
              disabled={!startDate}
              onChange={changeEnd}
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-sub">
            {TRIP_LIMITS.maxDays - 1}박 {TRIP_LIMITS.maxDays}일까지 비교할 수 있어요.
          </p>
        </fieldset>

        <Stepper
          label="인원"
          value={people}
          valueText={`${people}명`}
          min={TRIP_LIMITS.minPeople}
          max={TRIP_LIMITS.maxPeople}
          onChange={onPeopleChange}
          decreaseLabel="인원 줄이기"
          increaseLabel="인원 늘리기"
        />
      </div>

      <div className="mt-6 grid gap-3">
        <SearchButton
          icon={<Smartphone className="size-5" />}
          label="eSIM·와이파이"
          sub="판매처별 1인 최저가"
          phase={phase.esim}
          onClick={() => onSearch("esim")}
        />
        <SearchButton
          icon={<TrainFront className="size-5" />}
          label="대중교통·렌터카"
          sub="1인 이동비·렌터카 검색"
          phase={phase.rental}
          onClick={() => onSearch("rental")}
        />
      </div>
      <ShareConditions city={city} days={days} people={people} getShareUrl={getShareUrl} />
    </div>
  );
}
