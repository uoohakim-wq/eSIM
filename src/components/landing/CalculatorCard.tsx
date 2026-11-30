"use client";

import { useId, type ReactNode } from "react";
import { ArrowRight, CarFront, ChevronDown, Divide, Dot, Equal, Minus, TrainFront } from "lucide-react";
import { AFFILIATE_LINKS, CITIES, LAST_UPDATED, TRIP_LIMITS, type CityData } from "@/data/japanData";
import { UPCOMING_DESTINATIONS } from "@/data/siteContent";
import { INCLUDE_OPTIONS, INHOUSE_ENABLED, type IncludeOptionKey, type IncludeOptions } from "@/data/products";
import type { TelecomKey, TripQuote } from "@/lib/calc";
import { DATA_NEED_LABEL, type DataNeed } from "@/lib/esim";
import { formatKoreanApprox, formatNightsDays, formatWon } from "@/lib/format";
import Stepper from "@/components/ui/Stepper";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";

const AFFILIATE_REL = "noopener noreferrer nofollow sponsored";

const SWITCH_LABEL: Record<TelecomKey, string> = {
  esim: "일본 eSIM으로 바꾸면",
  wifi: "포켓 와이파이로 나눠 쓰면",
  roaming: "더 저렴한 대안 없음",
};

interface Props {
  city: CityData;
  days: number;
  people: number;
  noEsimSupport: boolean;
  dataNeed: DataNeed;
  includeOptions: IncludeOptions;
  quote: TripQuote;
  onCityChange: (slug: string) => void;
  onDaysChange: (days: number) => void;
  onPeopleChange: (people: number) => void;
  onToggleEsim: () => void;
  onToggleOption: (key: IncludeOptionKey) => void;
  onCompareEsim: () => void;
  onCompareRental: () => void;
  onProductsCta: () => void; // 2단계(인하우스) 전용
}

// Wise 스타일 세로 타임라인 한 줄: 원형 연산자 아이콘이 세로선 중앙을 관통
function TimelineRow({ icon, label, sub, value }: { icon: ReactNode; label: string; sub?: string; value: ReactNode }) {
  return (
    <li className="relative pl-7">
      <span
        aria-hidden
        className="absolute -left-[13px] top-0.5 grid size-6 place-items-center rounded-full border-2 border-timeline bg-white text-ink-sub"
      >
        {icon}
      </span>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <span className="text-sm text-ink-sub">
          {label}
          {sub && <span className="block text-xs text-ink-muted">{sub}</span>}
        </span>
        <span className="text-base tabular-nums">{value}</span>
      </div>
    </li>
  );
}

const INLINE_ACTION_CLASS =
  "inline-flex items-center gap-1 self-start rounded-full text-sm font-bold text-brand-deep underline-offset-4 hover:underline";

function TransportOption({
  icon,
  title,
  perPerson,
  detail,
  action,
}: {
  icon: ReactNode;
  title: string;
  perPerson: number;
  detail: string;
  action: ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-line p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        <span aria-hidden className="text-ink-sub">
          {icon}
        </span>
        {title}
      </p>
      <p className="mt-2 text-xl font-black tabular-nums text-ink">{formatWon(perPerson)}</p>
      <p className="text-xs tabular-nums text-ink-sub">1인 · {detail}</p>
      <div className="mt-3">{action}</div>
    </div>
  );
}

export default function CalculatorCard({
  city,
  days,
  people,
  noEsimSupport,
  dataNeed,
  includeOptions,
  quote,
  onCityChange,
  onDaysChange,
  onPeopleChange,
  onToggleEsim,
  onToggleOption,
  onCompareEsim,
  onCompareRental,
  onProductsCta,
}: Props) {
  const destinationId = useId();
  const { telecom, transport, perPerson } = quote;
  const eventBase = { city: city.slug, days, people, placement: "calculator" };

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-xl shadow-black/5 sm:p-7">
      {/* ── 입력 영역 ── */}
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
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink-sub"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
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
          <Stepper
            label="일정"
            value={days}
            valueText={formatNightsDays(days)}
            min={TRIP_LIMITS.minDays}
            max={TRIP_LIMITS.maxDays}
            onChange={onDaysChange}
            decreaseLabel="일정 줄이기"
            increaseLabel="일정 늘리기"
          />
        </div>

        {INHOUSE_ENABLED && (
          <fieldset>
            <legend className="text-sm font-semibold text-ink-sub">
              포함 항목 <span className="font-normal">· 아래 여행 상품 추천에 반영돼요</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {INCLUDE_OPTIONS.map((option) => (
                <TogglePill
                  key={option.key}
                  pressed={includeOptions[option.key]}
                  onToggle={() => onToggleOption(option.key)}
                >
                  {option.label}
                </TogglePill>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="text-sm font-semibold text-ink-sub">통신 조건</legend>
          <div className="mt-2">
            <TogglePill pressed={noEsimSupport} onToggle={onToggleEsim}>
              eSIM 미지원 휴대폰 포함
            </TogglePill>
          </div>
        </fieldset>
      </div>

      {/* ── 통신비: 세로 타임라인 계산선 ── */}
      <div className="mt-8">
        <p className="text-sm font-bold text-ink">
          통신비 · 1인 {formatNightsDays(days)}{" "}
          <span className="font-semibold text-ink-sub">({DATA_NEED_LABEL[dataNeed]})</span>
        </p>
        <ol className="ml-3 mt-4 space-y-5 border-l-2 border-timeline py-1">
          <TimelineRow
            icon={<Dot className="size-4" strokeWidth={4} />}
            label="통신사 로밍 최저"
            sub={telecom.roaming.detail ?? "평균 시세 기준"}
            value={<s className="text-ink-sub">{formatWon(telecom.roaming.perPerson)}</s>}
          />
          <TimelineRow
            icon={<Minus className="size-3.5" strokeWidth={3} />}
            label={SWITCH_LABEL[telecom.best.key]}
            value={<span className="font-bold text-brand">−{formatWon(telecom.savedPerPerson)}</span>}
          />
          {telecom.best.key === "wifi" && (
            <TimelineRow
              icon={<Divide className="size-3.5" strokeWidth={3} />}
              label={`포켓 와이파이 1대 ÷ ${people}명`}
              sub={`1대 ${formatWon(telecom.wifi.total)}`}
              value={<span className="text-ink">{formatWon(telecom.wifi.perPerson)}</span>}
            />
          )}
          <TimelineRow
            icon={<Equal className="size-3.5" strokeWidth={3} />}
            label={`1인 통신비 · ${telecom.best.label}`}
            sub={telecom.best.detail ?? (telecom.best.isEstimate ? "평균 시세 기준" : undefined)}
            value={<span className="font-black text-ink">{formatWon(telecom.best.perPerson)}</span>}
          />
        </ol>
        {telecom.best.link && (
          <TrackedLink
            href={telecom.best.link}
            target="_blank"
            rel={AFFILIATE_REL}
            event="affiliate_click"
            eventParams={{ ...eventBase, button_type: telecom.best.key }}
            className="ml-10 mt-3 inline-flex items-center gap-1 rounded-full text-sm font-bold text-brand-deep underline-offset-4 hover:underline"
          >
            {telecom.best.key === "esim" && !telecom.best.isEstimate
              ? "이 요금제 판매처에서 보기"
              : `${telecom.best.label} 최저가 확인`}
            <ArrowRight className="size-4" aria-hidden />
          </TrackedLink>
        )}
      </div>

      {/* ── 현지 이동비: 대중교통 vs 렌터카 나란히 ── */}
      <div className="mt-8">
        <p className="text-sm font-bold text-ink">현지 이동비 · 1인 {formatNightsDays(days)}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <TransportOption
            icon={<TrainFront className="size-4" />}
            title="대중교통 · 패스"
            perPerson={transport.transitPerPerson}
            detail={`1일 ${formatWon(city.transitDailyPerPerson)} × ${days}일 (평균 시세)`}
            action={
              <TrackedLink
                href={AFFILIATE_LINKS.transitPass}
                target="_blank"
                rel={AFFILIATE_REL}
                event="affiliate_click"
                eventParams={{ ...eventBase, button_type: "transit_pass" }}
                className={INLINE_ACTION_CLASS}
              >
                교통패스 최저가
                <ArrowRight className="size-4" aria-hidden />
              </TrackedLink>
            }
          />
          <TransportOption
            icon={<CarFront className="size-4" />}
            title={`렌터카 · ${transport.car.label} ${transport.car.seats}인승`}
            perPerson={transport.rentalPerPerson}
            detail={`1대 ${transport.rentalDays}일 ${formatWon(transport.carTotal)} ÷ ${people}명 (평균 시세)`}
            action={
              <button type="button" onClick={onCompareRental} className={INLINE_ACTION_CLASS}>
                실시간 가격 검색
                <ArrowRight className="size-4" aria-hidden />
              </button>
            }
          />
        </div>
      </div>

      {/* ── 결과 박스 ── */}
      <div className="mt-8 rounded-2xl bg-surface-alt p-5">
        <p className="text-sm font-semibold text-ink-sub">1인 예상 최저 고정비 (통신 + 현지 이동)</p>
        <dl className="mt-3 space-y-3">
          {[
            { label: "대중교통 이용 시", value: perPerson.withTransit },
            { label: "렌터카 이용 시", value: perPerson.withRental },
          ].map((row) => (
            <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <dt className="text-sm font-semibold text-ink">{row.label}</dt>
              <dd className="text-right">
                <span className="block text-3xl font-black tracking-tight tabular-nums text-ink">
                  {formatWon(row.value)}
                </span>
                <span className="text-sm tabular-nums text-ink-sub">{formatKoreanApprox(row.value)}</span>
              </dd>
            </div>
          ))}
        </dl>
        {telecom.savedTotal > 0 && (
          <p className="mt-4 rounded-full bg-brand-tint px-4 py-2 text-center text-sm font-bold tabular-nums text-brand-tint-ink">
            통신사 로밍보다 총 {formatWon(telecom.savedTotal)} 아낄 수 있어요
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={INHOUSE_ENABLED ? onProductsCta : onCompareEsim}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-hover"
      >
        {INHOUSE_ENABLED
          ? `${city.name} ${people}인 최저가 상품 바로 보기`
          : `${formatNightsDays(days)} eSIM 요금제 가격순 보기`}
        <ArrowRight className="size-5 shrink-0" aria-hidden />
      </button>

      <p className="mt-4 text-center text-xs leading-relaxed text-ink-sub">
        ※ eSIM·로밍은 판매처 요금표 기준(요금제별 확인일 표시), 포켓 와이파이·교통·렌터카는 평균 시세 추정치(기준일{" "}
        {LAST_UPDATED})예요. 최종 결제 금액은 판매처 기준이며, 제휴 링크를 통해 소정의 수수료를 받을 수 있어요.
      </p>
    </div>
  );
}
