"use client";

import { useId, type ReactNode } from "react";
import { ArrowRight, CarFront, ChevronDown, Divide, Dot, Equal, Minus, TrainFront } from "lucide-react";
import { CITIES, LAST_UPDATED, TRIP_LIMITS, type CityData } from "@/data/japanData";
import { UPCOMING_DESTINATIONS } from "@/data/siteContent";
import { INCLUDE_OPTIONS, INHOUSE_ENABLED, type IncludeOptionKey, type IncludeOptions } from "@/data/products";
import { TELECOM_TYPES, type TelecomKey, type TelecomType, type TripQuote } from "@/lib/calc";
import { DATA_NEED_LABEL, type DataNeed } from "@/lib/esim";
import { formatKoreanApprox, formatNightsDays, formatNumber, formatWon } from "@/lib/format";
import Stepper from "@/components/ui/Stepper";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";
import RollingNumber from "@/components/ui/RollingNumber";
import CompareEvidence from "@/components/compare/CompareEvidence";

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
  telecomType: TelecomType;
  dataNeed: DataNeed;
  includeOptions: IncludeOptions;
  quote: TripQuote;
  onCityChange: (slug: string) => void;
  onDaysChange: (days: number) => void;
  onPeopleChange: (people: number) => void;
  onTelecomTypeChange: (type: TelecomType) => void;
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
          {sub && <span className="block text-xs text-ink-sub">{sub}</span>}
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
  note,
  action,
  cheaper,
}: {
  icon: ReactNode;
  title: string;
  perPerson: number;
  detail: string;
  note?: string | null;
  action: ReactNode;
  cheaper: boolean; // 두 이동 수단 중 1인 비용이 더 낮은 쪽
}) {
  return (
    <div className={`flex flex-col rounded-2xl border p-4 transition-colors ${cheaper ? "border-brand ring-1 ring-brand" : "border-line"}`}>
      <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
        <span aria-hidden className="text-ink-sub">
          {icon}
        </span>
        {title}
        {cheaper && (
          <span className="rounded-full bg-brand-deep px-2 py-0.5 text-[11px] font-bold text-white">더 저렴</span>
        )}
      </p>
      <p className="mt-2 text-xl font-black text-ink">
        <RollingNumber value={perPerson} />
      </p>
      <p className="break-keep text-xs tabular-nums text-ink-sub">1인 · {detail}</p>
      {note && <p className="mt-1 break-keep text-[11px] leading-snug text-ink-sub">※ {note}</p>}
      <div className="mt-auto pt-3">{action}</div>
    </div>
  );
}

export default function CalculatorCard({
  city,
  days,
  people,
  telecomType,
  dataNeed,
  includeOptions,
  quote,
  onCityChange,
  onDaysChange,
  onPeopleChange,
  onTelecomTypeChange,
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
          <legend className="text-sm font-semibold text-ink-sub">통신 수단</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TELECOM_TYPES.map((t) => (
              <TogglePill key={t.key} pressed={telecomType === t.key} onToggle={() => onTelecomTypeChange(t.key)}>
                {t.label}
              </TogglePill>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-sub">
            {telecomType === "esim"
              ? "eSIM은 1인 1개씩 필요해요. eSIM이 안 되는 휴대폰이 있다면 포켓 와이파이를 골라 보세요."
              : "포켓 와이파이는 1대를 일행이 나눠 써서 인원이 많을수록 1인 금액이 내려가요."}
          </p>
        </fieldset>
      </div>

      {/* ── 통신비: 세로 타임라인 계산선 ── */}
      <div className="mt-8">
        <p className="text-sm font-bold text-ink">
          통신비 · 1인 {formatNightsDays(days)}{" "}
          <span className="font-semibold text-ink-sub">({DATA_NEED_LABEL[dataNeed]})</span>
        </p>

        {/* 비교 근거: 여러 안을 한 줄로 세워 최저가를 바로 확인 */}
        <div className="mt-3">
          <CompareEvidence
            runKey={`${city.slug}-${days}-${people}-${telecomType}-${dataNeed}`}
            ranked={telecom.ranked}
            comparedPlans={telecom.comparedPlans}
            providers={telecom.providers}
            seeAllLabel={telecomType === "esim" ? "eSIM 전체 비교 보기" : "포켓 와이파이 전체 비교 보기"}
            onSeeAll={onCompareEsim}
          />
        </div>

        <ol className="ml-3 mt-6 space-y-5 border-l-2 border-timeline py-1">
          <TimelineRow
            icon={<Dot className="size-4" strokeWidth={4} />}
            label="통신사 로밍 최저"
            sub={telecom.roaming.detail ?? "평균 시세 기준"}
            value={
              <s className="text-ink-sub">
                <RollingNumber value={telecom.roaming.perPerson} />
              </s>
            }
          />
          <TimelineRow
            icon={<Minus className="size-3.5" strokeWidth={3} />}
            label={SWITCH_LABEL[telecom.best.key]}
            value={
              <span className="font-bold text-brand">
                −<RollingNumber value={telecom.savedPerPerson} />
              </span>
            }
          />
          {telecom.best.key === "wifi" && (
            <TimelineRow
              icon={<Divide className="size-3.5" strokeWidth={3} />}
              label={`포켓 와이파이 1대 ÷ ${people}명`}
              sub={`1대 ${formatWon(telecom.best.total)}`}
              value={<RollingNumber value={telecom.best.perPerson} className="text-ink" />}
            />
          )}
          <TimelineRow
            icon={<Equal className="size-3.5" strokeWidth={3} />}
            label={`1인 통신비 · ${telecom.best.label}`}
            sub={telecom.best.detail ?? (telecom.best.isEstimate ? "평균 시세 기준" : undefined)}
            value={<RollingNumber value={telecom.best.perPerson} className="font-black text-ink" />}
          />
        </ol>
        {telecom.best.link && (
          <TrackedLink
            href={telecom.best.link}
            target="_blank"
            rel={telecom.best.isAffiliate ? AFFILIATE_REL : "noopener noreferrer nofollow"}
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
            cheaper={transport.transitPerPerson <= transport.rentalPerPerson}
            detail={`공항 왕복 ${formatNumber(transport.transit.airportRoundTripJpy)}엔 + ${city.transit.pass.name} ${transport.transit.passDays}일 ${formatNumber(transport.transit.passJpy)}엔 (공식 요금)`}
            note={city.transit.note}
            action={
              // 운영사 공식 안내 페이지 (제휴 링크 아님)
              <TrackedLink
                href={city.transit.pass.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                event="affiliate_click"
                eventParams={{ ...eventBase, button_type: "transit_pass", is_affiliate: false }}
                className={INLINE_ACTION_CLASS}
              >
                {city.transit.pass.name} 공식 안내
                <ArrowRight className="size-4" aria-hidden />
              </TrackedLink>
            }
          />
          <TransportOption
            icon={<CarFront className="size-4" />}
            title={`렌터카 · ${transport.car.label} ${transport.car.seats}인승`}
            perPerson={transport.rentalPerPerson}
            cheaper={transport.rentalPerPerson < transport.transitPerPerson}
            detail={`1대 ${transport.rentalDays}일 ${formatWon(transport.carTotal)} ÷ ${people}명 (공식 정가+면책보상 기준)`}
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
              <dt className="flex items-center gap-2 text-sm font-semibold text-ink">
                {row.label}
                {row.value === perPerson.lowest && (
                  <span className="rounded-full bg-brand-deep px-2 py-0.5 text-[11px] font-bold text-white">최저</span>
                )}
              </dt>
              <dd className="text-right">
                <RollingNumber value={row.value} className="text-3xl font-black tracking-tight text-ink" />
                <span className="block text-sm tabular-nums text-ink-sub">{formatKoreanApprox(row.value)}</span>
              </dd>
            </div>
          ))}
        </dl>
        {telecom.savedTotal > 0 && (
          <p className="mt-4 rounded-full bg-brand-tint px-4 py-2 text-center text-sm font-bold text-brand-tint-ink">
            통신사 로밍보다 총 <RollingNumber value={telecom.savedTotal} /> 아낄 수 있어요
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
        ※ eSIM·로밍·포켓 와이파이·대중교통은 판매처·운영사 공식 요금 기준이고, 렌터카는 대형 4사 공식 정가+면책보상 참고값이에요
        (기준일 {LAST_UPDATED}, 엔화는 하나은행 매매기준율 환산). 최종 결제 금액은 판매처 기준이며, 제휴 링크를 통해 소정의 수수료를 받을 수 있어요.
      </p>
    </div>
  );
}
