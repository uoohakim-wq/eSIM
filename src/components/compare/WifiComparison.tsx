"use client";

import { useMemo } from "react";
import { ArrowRight, SearchX, Wifi } from "lucide-react";
import { TRIP_LIMITS, FX_JPY_KRW } from "@/data/japanData";
import { PICKUP_LABELS, WIFI_PLANS, WIFI_PROVIDERS } from "@/data/wifiPlans";
import { cheapestRoaming, DATA_NEED_LABEL, DATA_NEED_OPTIONS, describeData, type DataNeed } from "@/lib/esim";
import { matchWifiPlans, type WifiMatch } from "@/lib/wifi";
import { formatNightsDays, formatNumber, formatWon } from "@/lib/format";
import Stepper from "@/components/ui/Stepper";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";
import RollingNumber from "@/components/ui/RollingNumber";
import TelecomTypeSwitch from "@/components/compare/TelecomTypeSwitch";
import type { TelecomType } from "@/lib/calc";

interface Props {
  citySlug: string;
  days: number;
  people: number;
  dataNeed: DataNeed;
  onDaysChange: (days: number) => void;
  onPeopleChange: (people: number) => void;
  onDataNeedChange: (need: DataNeed) => void;
  onTelecomTypeChange: (type: TelecomType) => void;
}

function WifiRow({ match, rank, days, people, eventBase }: { match: WifiMatch; rank: number; days: number; people: number; eventBase: Record<string, string | number> }) {
  const { plan, total, perPerson } = match;
  const isLowest = rank === 0;
  const chips = [
    describeData(plan.data),
    PICKUP_LABELS[plan.pickup],
    plan.discount ? `${plan.discount.fromDay}일째부터 하루 ${formatWon(plan.discount.dailyKrw)}` : `하루 ${formatWon(plan.dailyKrw)}`,
  ];

  return (
    <li
      className={`animate-rise-in rounded-3xl border bg-white p-5 sm:p-6 ${isLowest ? "border-brand ring-1 ring-brand" : "border-line"}`}
      style={{ animationDelay: `${Math.min(rank, 7) * 0.05}s` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-64">
          <p className="flex flex-wrap items-center gap-2">
            {isLowest && <span className="rounded-full bg-brand-deep px-2.5 py-0.5 text-xs font-bold text-white">최저가</span>}
            <span className="text-sm font-bold text-brand-deep">{plan.provider}</span>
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
        <div className="flex w-full flex-wrap items-end justify-between gap-3 sm:w-auto sm:shrink-0 sm:flex-col sm:items-end sm:gap-0 sm:text-right">
          <div>
            <p className="text-xs font-semibold text-ink-sub">
              {formatNightsDays(days)} · {people > 1 ? `${people}명이 1대 공유 · 1인` : "1대"}
            </p>
            <p className="text-2xl font-black tracking-tight text-ink">
              <RollingNumber value={perPerson} />
            </p>
            <p className="text-xs tabular-nums text-ink-sub">
              1대 <RollingNumber value={total} />
            </p>
          </div>
          <TrackedLink
            href={plan.url}
            target="_blank"
            rel={plan.isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
            event="affiliate_click"
            eventParams={{ ...eventBase, button_type: "pocket_wifi", provider: plan.provider, plan_id: plan.id, rank: rank + 1, is_affiliate: plan.isAffiliate }}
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
          ` · 하루 ${formatNumber(plan.originalPrice.amountPerDay)}엔 기준 환산 (100엔 ${FX_JPY_KRW.per100}원)`}
        {plan.note && ` · ${plan.note}`}
        {!plan.isAffiliate && " · 제휴 링크 아님"}
      </p>
    </li>
  );
}

// 포켓 와이파이 비교: 1대 대여료 가격순, 1인 금액(대여료 ÷ 인원)을 함께 표시
export default function WifiComparison({ citySlug, days, people, dataNeed, onDaysChange, onPeopleChange, onDataNeedChange, onTelecomTypeChange }: Props) {
  const matches = useMemo(() => matchWifiPlans(days, people, dataNeed), [days, people, dataNeed]);
  const roaming = useMemo(() => cheapestRoaming(days, dataNeed), [days, dataNeed]);
  const best = matches[0];
  const eventBase = { city: citySlug, days, people, placement: "wifi_list" };
  const runKey = `${days}-${people}-${dataNeed}`;

  return (
    <section id="esim" aria-labelledby="esim-title" className="-scroll-mt-14 bg-surface-alt">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
          <Wifi className="size-4" aria-hidden />
          일본 포켓 와이파이 가격 비교
        </p>
        <h2 id="esim-title" className="mt-2 break-keep text-3xl font-black tracking-tight text-ink sm:text-4xl">
          판매처별 포켓 와이파이, 가격순으로
        </h2>
        <p className="mt-3 break-keep text-ink-sub">
          판매처 {WIFI_PROVIDERS.length}곳 · 요금제 {WIFI_PLANS.length}개를 1대 대여료 가격순으로 보여드려요. 1대를 일행이 나눠
          쓰면 1인 금액이 내려가요.
        </p>

        <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
          <TelecomTypeSwitch value="wifi" onChange={onTelecomTypeChange} />
          <div className="grid max-w-md gap-4 sm:grid-cols-2">
            <Stepper label="여행 일정 (계산기와 연동)" value={days} valueText={formatNightsDays(days)} min={TRIP_LIMITS.minDays} max={TRIP_LIMITS.maxDays} onChange={onDaysChange} decreaseLabel="일정 줄이기" increaseLabel="일정 늘리기" />
            <Stepper label="함께 쓰는 인원" value={people} valueText={`${people}명`} min={TRIP_LIMITS.minPeople} max={TRIP_LIMITS.maxPeople} onChange={onPeopleChange} decreaseLabel="인원 줄이기" increaseLabel="인원 늘리기" />
          </div>
          <fieldset>
            <legend className="text-sm font-semibold text-ink-sub">데이터</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {DATA_NEED_OPTIONS.map((o) => (
                <TogglePill key={o.key} pressed={dataNeed === o.key} onToggle={() => onDataNeedChange(o.key)}>
                  {o.label}
                </TogglePill>
              ))}
            </div>
          </fieldset>
        </div>

        {best && roaming && roaming.price > best.perPerson && (
          <p className="mt-6 rounded-3xl bg-brand-tint px-5 py-4 text-sm font-semibold leading-relaxed text-brand-tint-ink">
            {formatNightsDays(days)} · {DATA_NEED_LABEL[dataNeed]} 기준 최저 포켓 와이파이는 {people}명이 나눠 쓰면 1인{" "}
            <strong className="font-black">
              <RollingNumber value={best.perPerson} />
            </strong>
            으로, 통신사 로밍 최저({roaming.plan.provider} {roaming.plan.name}) <RollingNumber value={roaming.price} />
            보다{" "}
            <strong className="font-black">
              <RollingNumber value={roaming.price - best.perPerson} />
            </strong>{" "}
            저렴해요.
          </p>
        )}

        {matches.length > 0 ? (
          <>
            <div key={runKey} className="relative mt-6 overflow-hidden rounded-full bg-white px-4 py-2">
              <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
                <div className="h-full w-full animate-scan bg-linear-to-r from-transparent via-brand to-transparent" />
              </div>
              <p className="grid text-sm text-ink-sub">
                <span aria-hidden className="animate-status-out [grid-area:1/1]">
                  요금제 {WIFI_PLANS.length}개에서 조건에 맞는 요금제 찾는 중…
                </span>
                <span className="animate-status-in [grid-area:1/1]" aria-live="polite">
                  요금제 {WIFI_PLANS.length}개 중 조건에 맞는 <strong className="font-bold text-ink">{matches.length}개</strong> · 대여료 가격순
                </span>
              </p>
            </div>
            <ol className="mt-3 space-y-3">
              {matches.map((m, i) => (
                <WifiRow key={m.plan.id} match={m} rank={i} days={days} people={people} eventBase={eventBase} />
              ))}
            </ol>
          </>
        ) : (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-14 text-center">
            <SearchX className="size-10 text-ink-sub" aria-hidden />
            <p className="mt-4 text-lg font-bold text-ink">조건에 맞는 포켓 와이파이가 없어요</p>
            <button type="button" onClick={() => onDataNeedChange("any")} className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover">
              데이터 조건 풀기
            </button>
          </div>
        )}

        <p className="mt-6 text-xs leading-relaxed text-ink-sub">
          ※ 판매처 공식 페이지에서 확인한 1대 대여료예요(선택 보험·배송비 제외). 수령 방식에 따라 가격이 다르고, 최종 가격은
          판매처 결제 화면 기준이에요. 일부 링크는 제휴 링크이며, 구매 시 소정의 수수료를 받을 수 있어요.
        </p>
      </div>
    </section>
  );
}
