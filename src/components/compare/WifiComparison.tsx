"use client";

import { useMemo } from "react";
import { ArrowRight, SearchX, Wifi } from "lucide-react";
import { TRIP_LIMITS } from "@/data/japanData";
import { PICKUP_LABELS, WIFI_PLANS, WIFI_PROVIDERS } from "@/data/wifiPlans";
import { DATA_NEED_OPTIONS, describeData, type DataNeed } from "@/lib/esim";
import { matchWifiPlans, type WifiMatch } from "@/lib/wifi";
import { formatNightsDays, formatNumber } from "@/lib/format";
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

function WifiRow({ match, rank, people, eventBase }: { match: WifiMatch; rank: number; people: number; eventBase: Record<string, string | number> }) {
  const { plan, total, perPerson } = match;
  const isLowest = rank === 0;
  const meta = [
    describeData(plan.data),
    PICKUP_LABELS[plan.pickup],
    plan.originalPrice ? `하루 ${formatNumber(plan.originalPrice.amountPerDay)}엔 환산` : null,
    plan.checkedAt ? `${plan.checkedAt} 확인` : null,
  ].filter(Boolean);

  return (
    <li className={`flex items-start gap-3 px-4 py-3.5 sm:px-5 ${isLowest ? "bg-brand-tint" : ""}`}>
      <span
        className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
          isLowest ? "bg-brand-deep text-white" : "bg-surface-alt text-ink-sub"
        }`}
      >
        {rank + 1}
      </span>
      <div className="min-w-0 flex-1">
        <p className="break-keep text-sm font-bold text-ink">
          {plan.provider} <span className="font-semibold text-ink-sub">· {plan.name}</span>
        </p>
        <p className="mt-0.5 break-keep text-xs text-ink-sub">{meta.join(" · ")}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
        <span>
          <RollingNumber value={perPerson} className="text-base font-black text-ink" />
          {people > 1 && (
            <span className="block text-[11px] tabular-nums text-ink-sub">
              1대 <RollingNumber value={total} />
            </span>
          )}
        </span>
        <TrackedLink
          hoverTitle={`${plan.provider} ${plan.name}`}
          href={plan.url}
          target="_blank"
          rel={plan.isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
          event="affiliate_click"
          eventParams={{ ...eventBase, button_type: "pocket_wifi", provider: plan.provider, plan_id: plan.id, rank: rank + 1, is_affiliate: plan.isAffiliate }}
          aria-label={`${plan.provider} ${plan.name} 구매 (새 창)`}
          className={`inline-flex items-center gap-0.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
            isLowest ? "bg-brand text-white hover:bg-brand-hover" : "border border-brand text-brand-deep hover:bg-brand-tint"
          }`}
        >
          구매
          <ArrowRight className="size-3.5" aria-hidden />
        </TrackedLink>
      </div>
    </li>
  );
}

// 포켓 와이파이 비교: 1대 대여료 가격순, 1인 금액(대여료 ÷ 인원)을 함께 표시
export default function WifiComparison({ citySlug, days, people, dataNeed, onDaysChange, onPeopleChange, onDataNeedChange, onTelecomTypeChange }: Props) {
  const matches = useMemo(() => matchWifiPlans(days, people, dataNeed), [days, people, dataNeed]);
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
            <p className="mt-3 px-1 text-xs text-ink-sub">
              {formatNightsDays(days)} · {people > 1 ? `1대를 ${people}명이 나눠 쓸 때 1인 가격` : "1대 가격"}
            </p>
            <ol className="mt-1.5 divide-y divide-line-soft overflow-hidden rounded-2xl border border-line bg-white">
              {matches.map((m, i) => (
                <WifiRow key={m.plan.id} match={m} rank={i} people={people} eventBase={eventBase} />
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
