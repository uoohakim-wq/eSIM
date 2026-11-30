"use client";

import { useMemo, useState } from "react";
import { ArrowRight, SearchX, Smartphone } from "lucide-react";
import { TRIP_LIMITS } from "@/data/japanData";
import { FX_USD_KRW, NETWORK_LABELS, type NetworkKey, type TelecomPlan } from "@/data/esimPlans";
import {
  DATA_NEED_LABEL,
  DATA_NEED_OPTIONS,
  DEFAULT_FILTERS,
  ESIM_PLAN_COUNT,
  ESIM_PROVIDER_COUNT,
  cheapestRoaming,
  describeData,
  matchEsimPlans,
  type PlanFilters,
} from "@/lib/esim";
import { formatNightsDays, formatNumber, formatWon, roundTo10 } from "@/lib/format";
import Stepper from "@/components/ui/Stepper";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";

const INITIAL_VISIBLE = 8;
const NETWORK_KEYS = Object.keys(NETWORK_LABELS) as NetworkKey[];

interface Props {
  citySlug: string;
  days: number;
  people: number;
  filters: PlanFilters;
  onDaysChange: (days: number) => void;
  onFiltersChange: (filters: PlanFilters) => void;
}

function hotspotText(hotspot: boolean | null) {
  if (hotspot === null) return "테더링 확인 필요";
  return hotspot ? "테더링 가능" : "테더링 불가";
}

function PlanRow({
  plan,
  price,
  rank,
  days,
  people,
  eventBase,
}: {
  plan: TelecomPlan;
  price: number;
  rank: number;
  days: number;
  people: number;
  eventBase: Record<string, string | number>;
}) {
  const isLowest = rank === 0;
  const chips = [
    describeData(plan.data),
    plan.dailyRate ? "1일 단위 구매" : `유효기간 ${plan.validityDays}일`,
    plan.networks.length > 0 ? plan.networks.map((n) => NETWORK_LABELS[n]).join("·") + " 망" : "망 정보 없음",
    hotspotText(plan.hotspot),
  ];

  return (
    <li
      className={`rounded-3xl border bg-white p-5 sm:p-6 ${isLowest ? "border-brand ring-1 ring-brand" : "border-line"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-64">
          <p className="flex flex-wrap items-center gap-2">
            {isLowest && (
              <span className="rounded-full bg-brand-deep px-2.5 py-0.5 text-xs font-bold text-white">최저가</span>
            )}
            <span className="text-sm font-bold text-brand-deep">{plan.provider}</span>
            {plan.promo && (
              <span className="rounded-full border border-line px-2 py-0.5 text-xs font-semibold text-ink-sub">
                기간 한정 할인가
              </span>
            )}
          </p>
          <h3 className="mt-1 break-keep text-lg font-bold leading-snug text-ink">{plan.name}</h3>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <li key={chip} className="rounded-full bg-surface-alt px-2.5 py-1 text-xs font-semibold text-ink-sub">
                {chip}
              </li>
            ))}
          </ul>
        </div>

        {/* 좁은 화면: 가격 왼쪽 + 버튼 오른쪽 한 줄 / 넓은 화면: 오른쪽 세로 정렬 */}
        <div className="flex w-full flex-wrap items-end justify-between gap-3 sm:w-auto sm:shrink-0 sm:flex-col sm:items-end sm:gap-0 sm:text-right">
          <div>
            <p className="text-xs font-semibold text-ink-sub">{formatNightsDays(days)} · 1인</p>
            <p className="text-2xl font-black tracking-tight tabular-nums text-ink">{formatWon(price)}</p>
            <p className="text-xs tabular-nums text-ink-sub">
              하루 약 {formatWon(roundTo10(price / days))}
              {people > 1 && ` · ${people}명 ${formatWon(price * people)}`}
            </p>
          </div>
          <TrackedLink
            href={plan.url}
            target="_blank"
            rel={plan.isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
            event="affiliate_click"
            eventParams={{
              ...eventBase,
              button_type: "esim",
              provider: plan.provider,
              plan_id: plan.id,
              rank: rank + 1,
              is_affiliate: plan.isAffiliate,
            }}
            className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover sm:ml-0 sm:mt-3"
          >
            판매처에서 보기
            <ArrowRight className="size-4" aria-hidden />
          </TrackedLink>
        </div>
      </div>
      <p className="mt-4 border-t border-line-soft pt-3 text-xs text-ink-sub">
        가격 확인 {plan.checkedAt}
        {plan.originalPrice &&
          ` · US$${plan.originalPrice.amount} 기준 환산 (1달러 ${formatNumber(FX_USD_KRW.rate)}원, ${FX_USD_KRW.checkedAt})`}
        {!plan.isAffiliate && " · 제휴 링크 아님"}
      </p>
    </li>
  );
}

// 다나와식 요금제 목록: 일정·데이터 조건을 덮는 요금제를 판매처별 최저 1개씩, 가격순으로
export default function EsimComparison({ citySlug, days, people, filters, onDaysChange, onFiltersChange }: Props) {
  const [showAll, setShowAll] = useState(false);
  const matches = useMemo(() => matchEsimPlans(days, filters), [days, filters]);
  const roaming = useMemo(() => cheapestRoaming(days, filters.dataNeed), [days, filters.dataNeed]);
  const visible = showAll ? matches : matches.slice(0, INITIAL_VISIBLE);
  const best = matches[0];
  const eventBase = { city: citySlug, days, people, placement: "esim_list" };
  const update = (patch: Partial<PlanFilters>) => onFiltersChange({ ...filters, ...patch });

  return (
    <section id="esim" aria-labelledby="esim-title" className="bg-surface-alt">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
          <Smartphone className="size-4" aria-hidden />
          일본 eSIM 가격 비교
        </p>
        <h2 id="esim-title" className="mt-2 break-keep text-3xl font-black tracking-tight text-ink sm:text-4xl">
          판매처별 eSIM 요금제, 가격순으로
        </h2>
        <p className="mt-3 break-keep text-ink-sub">
          {ESIM_PROVIDER_COUNT > 0
            ? `판매처 ${ESIM_PROVIDER_COUNT}곳 · 요금제 ${ESIM_PLAN_COUNT}개를 여행 일정과 데이터 조건으로 걸러 1인 가격순으로 보여드려요. 순위는 가격으로만 정해요.`
            : "판매처별 요금표를 준비하고 있어요."}
        </p>

        {/* ── 조건 ── */}
        <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <div className="max-w-xs">
            <Stepper
              label="여행 일정 (계산기와 연동)"
              value={days}
              valueText={formatNightsDays(days)}
              min={TRIP_LIMITS.minDays}
              max={TRIP_LIMITS.maxDays}
              onChange={onDaysChange}
              decreaseLabel="일정 줄이기"
              increaseLabel="일정 늘리기"
            />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-ink-sub">데이터</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {DATA_NEED_OPTIONS.map((o) => (
                <TogglePill key={o.key} pressed={filters.dataNeed === o.key} onToggle={() => update({ dataNeed: o.key })}>
                  {o.label}
                </TogglePill>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-semibold text-ink-sub">통신망</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <TogglePill pressed={filters.network === "all"} onToggle={() => update({ network: "all" })}>
                전체
              </TogglePill>
              {NETWORK_KEYS.map((key) => (
                <TogglePill key={key} pressed={filters.network === key} onToggle={() => update({ network: key })}>
                  {NETWORK_LABELS[key]}
                </TogglePill>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-sm font-semibold text-ink-sub">기타</legend>
            <div className="mt-2">
              <TogglePill pressed={filters.hotspotOnly} onToggle={() => update({ hotspotOnly: !filters.hotspotOnly })}>
                테더링(핫스팟) 가능만
              </TogglePill>
            </div>
          </fieldset>
        </div>

        {/* ── 로밍 대비 요약 ── */}
        {best && roaming && roaming.price > best.price && (
          <p className="mt-6 rounded-3xl bg-brand-tint px-5 py-4 text-sm font-semibold leading-relaxed text-brand-tint-ink">
            {formatNightsDays(days)} · {DATA_NEED_LABEL[filters.dataNeed]} 기준 최저 eSIM은{" "}
            <strong className="font-black tabular-nums">{formatWon(best.price)}</strong>으로, 통신사 로밍 최저(
            {roaming.plan.provider} {roaming.plan.name}) {formatWon(roaming.price)}보다{" "}
            <strong className="font-black tabular-nums">{formatWon(roaming.price - best.price)}</strong> 저렴해요.
            {roaming.basis !== filters.dataNeed && (
              <span className="mt-1 block text-xs font-semibold">
                ※ 통신사 로밍에는 {DATA_NEED_LABEL[filters.dataNeed]} 상품이 없어 {DATA_NEED_LABEL[roaming.basis]} 요금제와
                비교했어요.
              </span>
            )}
          </p>
        )}

        {/* ── 목록 ── */}
        {matches.length > 0 ? (
          <>
            <p className="mt-6 text-sm text-ink-sub" aria-live="polite">
              조건에 맞는 요금제 {matches.length}개
            </p>
            <ol className="mt-3 space-y-3">
              {visible.map((m, i) => (
                <PlanRow
                  key={m.plan.id}
                  plan={m.plan}
                  price={m.price}
                  rank={i}
                  days={days}
                  people={people}
                  eventBase={eventBase}
                />
              ))}
            </ol>
            {matches.length > INITIAL_VISIBLE && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                aria-expanded={showAll}
                className="mt-4 w-full rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink hover:border-brand"
              >
                {showAll ? "접기" : `요금제 ${matches.length - INITIAL_VISIBLE}개 더 보기`}
              </button>
            )}
          </>
        ) : (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <SearchX className="size-10 text-ink-sub" aria-hidden />
            <p className="mt-4 text-lg font-bold text-ink">
              {ESIM_PLAN_COUNT > 0 ? "조건에 맞는 요금제가 없어요" : "요금표를 준비하고 있어요"}
            </p>
            {ESIM_PLAN_COUNT > 0 && (
              <button
                type="button"
                onClick={() => onFiltersChange(DEFAULT_FILTERS)}
                className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover"
              >
                조건 초기화
              </button>
            )}
          </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-sub">
          ※ 가격은 각 판매처 공식 페이지에서 확인한 값이며 확인일 이후 바뀔 수 있어요. 최종 가격은 판매처 결제 화면 기준이에요.
          외화 상품은 카드 해외결제 수수료가 붙을 수 있어요. 일부 링크는 제휴 링크이며, 구매 시 소정의 수수료를 받을 수 있어요.
        </p>
      </div>
    </section>
  );
}
