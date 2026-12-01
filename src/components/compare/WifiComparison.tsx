"use client";

import { useMemo } from "react";
import { ArrowRight, SearchX, Wifi } from "lucide-react";
import { PICKUP_LABELS } from "@/data/wifiPlans";
import { DATA_NEED_OPTIONS, describeData, type DataNeed } from "@/lib/esim";
import { matchWifiPlans, type WifiMatch } from "@/lib/wifi";
import { formatNightsDays, formatNumber, formatWon } from "@/lib/format";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";
import RollingNumber from "@/components/ui/RollingNumber";
import TelecomTypeSwitch from "@/components/compare/TelecomTypeSwitch";
import SearchGate, { type SearchPhase } from "@/components/compare/SearchGate";
import { AD_SLOTS } from "@/lib/adsense";
import type { TelecomType } from "@/lib/calc";

interface Props {
  citySlug: string;
  days: number;
  people: number;
  dataNeed: DataNeed;
  phase: SearchPhase; // 조회 전·조회 중·결과
  onSearch: () => void;
  roamingPerPerson: number; // 같은 일정·데이터 조건의 통신사 로밍 최저 1인 (비교 기준)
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
export default function WifiComparison({ citySlug, days, people, dataNeed, roamingPerPerson, onDataNeedChange, onTelecomTypeChange, phase, onSearch }: Props) {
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
        <SearchGate phase={phase} onSearch={onSearch} idleTitle="포켓 와이파이 최저가를 찾아볼까요?" loadingText="포켓 와이파이 대여료를 비교하고 있어요…" adSlot={AD_SLOTS.esimSearch}>

          <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
            <TelecomTypeSwitch value="wifi" onChange={onTelecomTypeChange} />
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
                    조건에 맞는 요금제 찾는 중…
                  </span>
                  <span className="animate-status-in [grid-area:1/1]" aria-live="polite">
                    조건에 맞는 요금제 · <strong className="font-bold text-ink">대여료 가격순</strong>
                  </span>
                </p>
              </div>
              <p className="mt-3 px-1 text-xs text-ink-sub">
                {formatNightsDays(days)} · {people > 1 ? `1대를 ${people}명이 나눠 쓸 때 1인 가격` : "1대 가격"}
                {roamingPerPerson > matches[0].perPerson && (
                  <>
                    {" · "}통신사 로밍 최저 {formatWon(roamingPerPerson)}보다{" "}
                    <strong className="whitespace-nowrap font-bold text-brand-tint-ink">{formatWon(roamingPerPerson - matches[0].perPerson)} 저렴</strong>
                  </>
                )}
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
              <button type="button" onClick={() => onDataNeedChange("daily1")} className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover">
                데이터 조건 풀기
              </button>
            </div>
          )}

          <p className="mt-6 text-xs leading-relaxed text-ink-sub">
            ※ 판매처 공식 페이지에서 확인한 1대 대여료예요(선택 보험·배송비 제외). 수령 방식에 따라 가격이 다르고, 최종 가격은
            판매처 결제 화면 기준이에요. 일부 링크는 제휴 링크이며, 구매 시 소정의 수수료를 받을 수 있어요.
          </p>
        </SearchGate>
      </div>
    </section>
  );
}
