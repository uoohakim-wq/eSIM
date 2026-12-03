"use client";

import { useMemo, useState } from "react";
import { ArrowRight, ChevronDown, SearchX, Smartphone, Wifi } from "lucide-react";
import { CHANNEL_LABELS, NETWORK_LABELS, type NetworkKey, type PlanOffer } from "@/data/esimPlans";
import {
  DATA_NEED_LABEL,
  DATA_NEED_OPTIONS,
  DEFAULT_FILTERS,
  ESIM_PLAN_COUNT,
  describeData,
  matchEsimPlans,
  type PlanFilters,
  type PlanMatch,
} from "@/lib/esim";
import { formatWon } from "@/lib/format";
import { matchWifiPlans, sharedDataNeed } from "@/lib/wifi";
import { trackEvent } from "@/lib/analytics";
import TogglePill from "@/components/ui/TogglePill";
import TrackedLink from "@/components/ui/TrackedLink";
import RollingNumber from "@/components/ui/RollingNumber";
import TelecomTypeSwitch from "@/components/compare/TelecomTypeSwitch";
import SearchGate, { type SearchPhase } from "@/components/compare/SearchGate";
import { AD_SLOTS } from "@/lib/adsense";
import type { TelecomType } from "@/lib/calc";

const INITIAL_VISIBLE = 8;
const NETWORK_KEYS = Object.keys(NETWORK_LABELS) as NetworkKey[];

interface Props {
  citySlug: string;
  days: number;
  people: number;
  filters: PlanFilters;
  phase: SearchPhase; // 조회 전·조회 중·결과
  onSearch: () => void;
  roamingPerPerson: number; // 같은 일정·데이터 조건의 통신사 로밍 최저 1인 (비교 기준)
  onFiltersChange: (filters: PlanFilters) => void;
  onTelecomTypeChange: (type: TelecomType) => void;
}

function hotspotText(hotspot: boolean | null) {
  if (hotspot === null) return "테더링 확인 필요";
  return hotspot ? "테더링 가능" : "테더링 불가";
}

const affiliateRel = (isAffiliate: boolean) =>
  isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow";

function PlanRow({
  match,
  rank,
  eventBase,
}: {
  match: PlanMatch;
  rank: number;
  eventBase: Record<string, string | number>;
}) {
  const { plan, offer, price, offers } = match;
  const otherOffers = offers.slice(1);
  const isLowest = rank === 0;
  // 핵심 조건만 한 줄로
  const meta = [
    describeData(plan.data),
    plan.dailyRate ? "1일 단위" : `${plan.validityDays}일`,
    plan.networks.length > 0 ? plan.networks.map((n) => NETWORK_LABELS[n]).join("·") + " 망" : null,
    hotspotText(plan.hotspot),
  ].filter(Boolean);
  const offerEvent = (o: PlanOffer, offerRank: number) => ({
    ...eventBase,
    button_type: "esim",
    provider: plan.provider,
    plan_id: plan.id,
    channel: o.channel,
    rank: rank + 1,
    offer_rank: offerRank,
    is_affiliate: o.isAffiliate,
  });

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
          {offer.promo && <span className="ml-1.5 text-xs font-semibold text-brand-deep">할인가</span>}
        </p>
        <p className="mt-0.5 break-keep text-xs text-ink-sub">
          {meta.join(" · ")}
          {offer.originalPrice && ` · US$${offer.originalPrice.amount} 환산`}
          {offer.checkedAt && ` · ${offer.checkedAt} 확인`}
        </p>
        {/* 상품 링크가 다른 옵션으로 열리는 채널: 골라야 할 옵션 이름 안내 */}
        {offer.optionName && (
          <p className="mt-0.5 break-keep text-xs text-ink-sub">
            {CHANNEL_LABELS[offer.channel]}에서 <strong className="font-semibold text-ink">{offer.optionName}</strong> 옵션 선택
          </p>
        )}
        {/* 같은 요금제의 다른 판매 채널 가격 */}
        {otherOffers.length > 0 && (
          <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
            {otherOffers.map(({ offer: o, price: p }, i) => (
              <TrackedLink
                key={o.channel}
                href={o.url}
                target="_blank"
                rel={affiliateRel(o.isAffiliate)}
                event="affiliate_click"
                eventParams={offerEvent(o, i + 2)}
                className="font-semibold text-ink underline underline-offset-2 hover:text-brand-deep"
              >
                {CHANNEL_LABELS[o.channel]} {formatWon(p)}
              </TrackedLink>
            ))}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1.5">
        <RollingNumber value={price} className="text-base font-black text-ink" />
        <TrackedLink
          hoverTitle={offer.optionName ? `${plan.provider} · ${offer.optionName}` : `${plan.provider} ${plan.name}`}
          href={offer.url}
          target="_blank"
          rel={affiliateRel(offer.isAffiliate)}
          event="affiliate_click"
          eventParams={offerEvent(offer, 1)}
          aria-label={`${plan.provider} ${plan.name} ${CHANNEL_LABELS[offer.channel]}에서 구매 (새 창)`}
          className={`inline-flex items-center gap-0.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
            isLowest ? "bg-brand text-white hover:bg-brand-hover" : "border border-brand text-brand-deep hover:bg-brand-tint"
          }`}
        >
          {offers.length > 1 || offer.channel !== "direct" ? CHANNEL_LABELS[offer.channel] : "구매"}
          <ArrowRight className="size-3.5" aria-hidden />
        </TrackedLink>
      </div>
    </li>
  );
}

// 다나와식 요금제 목록: 일정·데이터 조건을 덮는 요금제를 판매처별 최저 1개씩, 가장 싼 판매 채널 가격순으로
export default function EsimComparison({ citySlug, days, people, filters, roamingPerPerson, onFiltersChange, onTelecomTypeChange, phase, onSearch }: Props) {
  const [showAll, setShowAll] = useState(false);
  const matches = useMemo(() => matchEsimPlans(days, filters), [days, filters]);
  const visible = showAll ? matches : matches.slice(0, INITIAL_VISIBLE);
  const eventBase = { city: citySlug, days, people, placement: "esim_list" };
  const update = (patch: Partial<PlanFilters>) => onFiltersChange({ ...filters, ...patch });
  const runKey = `${days}-${filters.dataNeed}-${filters.network}-${filters.hotspotOnly}`;
  // 일행이 포켓 와이파이 1대를 나눠 쓰는 게 더 싸면 안내 (기기 데이터 = 1인 데이터 × 인원)
  const wifiNeed = sharedDataNeed(filters.dataNeed, people);
  const wifiBest = useMemo(
    () => (people > 1 ? matchWifiPlans(days, people, wifiNeed)[0] : undefined),
    [days, people, wifiNeed],
  );
  const wifiSaving = wifiBest && matches[0] ? matches[0].price - wifiBest.perPerson : 0;
  const switchToWifi = () => {
    trackEvent("telecom_switch", { from: "esim_wifi_hint", city: citySlug, days, people, saving: wifiSaving });
    onFiltersChange({ ...filters, dataNeed: wifiNeed });
    onTelecomTypeChange("wifi");
    // 버튼이 사라지므로 바뀐 섹션 제목으로 포커스 이동 (키보드 사용자가 위치를 잃지 않도록)
    requestAnimationFrame(() => {
      const heading = document.getElementById("esim-title");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
    });
  };

  return (
    <section id="esim" aria-labelledby="esim-title" className="-scroll-mt-14 bg-surface-alt">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
          <Smartphone className="size-4" aria-hidden />
          일본 eSIM 가격 비교
        </p>
        <h2 id="esim-title" className="mt-2 break-keep text-3xl font-black tracking-tight text-ink sm:text-4xl">
          판매처별 eSIM 요금제, 가격순으로
        </h2>
        <SearchGate phase={phase} onSearch={onSearch} idleTitle="판매처별 eSIM 최저가를 찾아볼까요?" loadingText="판매처별 eSIM 가격을 비교하고 있어요…" adSlot={AD_SLOTS.esimSearch}>

          {/* ── 조건 ── */}
          <div className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-5 sm:p-6">
            <TelecomTypeSwitch value="esim" onChange={onTelecomTypeChange} />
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
            {/* 자주 안 쓰는 조건은 접어 둠 (조건이 걸려 있으면 펼친 상태로 시작) */}
            <details
              open={filters.network !== "all" || filters.hotspotOnly}
              className="group [&_summary::-webkit-details-marker]:hidden"
            >
              <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded-full text-sm font-semibold text-ink-sub hover:text-ink">
                상세 조건 (통신망·테더링)
                <ChevronDown className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <div className="mt-4 space-y-5">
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
            </details>
          </div>

          {/* ── 목록 ── */}
          {matches.length > 0 ? (
            <>
              {/* 조건이 바뀔 때마다 진행 바 + 상태 문구 재생 (key 교체) */}
              <div key={runKey} className="relative mt-6 overflow-hidden rounded-full bg-white px-4 py-2">
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden">
                  <div className="h-full w-full animate-scan bg-linear-to-r from-transparent via-brand to-transparent" />
                </div>
                <p className="grid text-sm text-ink-sub">
                  <span aria-hidden className="animate-status-out [grid-area:1/1]">
                    조건에 맞는 요금제 찾는 중…
                  </span>
                  <span className="animate-status-in [grid-area:1/1]" aria-live="polite">
                    조건에 맞는 요금제 · <strong className="font-bold text-ink">1인 가격순</strong>
                  </span>
                </p>
              </div>
              {roamingPerPerson > matches[0].price && (
                <p className="mt-3 px-1 text-xs text-ink-sub">
                  1위가 통신사 로밍 최저 {formatWon(roamingPerPerson)}보다{" "}
                  <strong className="whitespace-nowrap font-bold text-brand-tint-ink">{formatWon(roamingPerPerson - matches[0].price)} 저렴</strong>
                </p>
              )}
              {wifiBest && wifiSaving > 0 && (
                <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex gap-2 break-keep text-sm text-ink-sub">
                    <Wifi className="mt-0.5 size-4 shrink-0 text-brand-deep" aria-hidden />
                    <span>
                      {people}명이 함께 다니면 포켓 와이파이 1대({DATA_NEED_LABEL[wifiNeed]})를 나눠 쓸 때 1인{" "}
                      <strong className="font-bold text-ink">{formatWon(wifiBest.perPerson)}</strong>, eSIM 1위보다{" "}
                      <strong className="whitespace-nowrap font-bold text-brand-tint-ink">{formatWon(wifiSaving)} 저렴</strong>해요.
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={switchToWifi}
                    className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-brand px-4 py-2 text-sm font-bold text-brand-deep hover:bg-brand-tint"
                  >
                    포켓 와이파이 보기
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>
              )}
              {/* 쿠팡 파트너스 필수 고지: 쿠팡 링크가 보이는 목록에서는 목록 위(첫 부분)에 표시 */}
              {visible.some((m) => m.plan.offers.some((o) => o.channel === "coupang")) && (
                <p className="mt-1 px-1 text-xs text-ink-sub">※ 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
              )}
              <ol className="mt-1.5 divide-y divide-line-soft overflow-hidden rounded-2xl border border-line bg-white">
                {visible.map((m, i) => (
                  <PlanRow key={m.plan.id} match={m} rank={i} eventBase={eventBase} />
                ))}
              </ol>
              {matches.length > INITIAL_VISIBLE && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                  className="mt-4 w-full rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink hover:border-brand"
                >
                  {showAll ? "접기" : "요금제 더 보기"}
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
            ※ 가격은 각 판매 채널(공식몰·쿠팡·네이버) 상품 페이지에서 확인한 값이며 확인일 이후 바뀔 수 있어요. 최종 가격은 결제
            화면 기준이에요. 외화 상품은 카드 해외결제 수수료가 붙을 수 있어요. 일부 링크는 제휴 링크이며, 구매 시 소정의
            수수료를 받을 수 있어요.
          </p>
        </SearchGate>
      </div>
    </section>
  );
}
