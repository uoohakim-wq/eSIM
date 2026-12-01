import {
  ESIM_PLANS,
  ROAMING_PLANS,
  coversTrip,
  offerTripPrice,
  sortedOffers,
  type DataAllowance,
  type NetworkKey,
  type PlanOffer,
  type TelecomPlan,
} from "@/data/esimPlans";

// "any"(조건 없음)는 화면 선택지에는 없고, 로밍 비교 기준을 찾을 때 마지막 완화 단계로만 씀
export type DataNeed = "daily1" | "daily2" | "daily3" | "unlimited" | "any";

// 하루 N GB = 하루 N GB 이상 쓸 수 있는 요금제 (1.5GB를 쓰면 '하루 2GB'를 고르면 됨)
export const DATA_NEED_OPTIONS: { key: DataNeed; label: string }[] = [
  { key: "daily1", label: "하루 1GB" },
  { key: "daily2", label: "하루 2GB" },
  { key: "daily3", label: "하루 3GB" },
  { key: "unlimited", label: "무제한" },
];

export const DATA_NEED_LABEL: Record<DataNeed, string> = {
  ...(Object.fromEntries(DATA_NEED_OPTIONS.map((o) => [o.key, o.label])) as Record<DataNeed, string>),
  any: "전체",
};

export interface PlanFilters {
  dataNeed: DataNeed;
  hotspotOnly: boolean;
  network: NetworkKey | "all";
}

export const DEFAULT_FILTERS: PlanFilters = { dataNeed: "daily1", hotspotOnly: false, network: "all" };

export interface PricedOffer {
  offer: PlanOffer;
  price: number; // 여행 일정 전체 1인 가격
}

export interface PlanMatch {
  plan: TelecomPlan;
  offers: PricedOffer[]; // 싼 채널 순
  offer: PlanOffer; // 최저가 채널
  price: number; // 최저가 채널 기준 여행 일정 전체 1인 가격
}

function priceMatch(plan: TelecomPlan, days: number): PlanMatch {
  const offers = sortedOffers(plan).map((offer) => ({ offer, price: offerTripPrice(plan, offer, days) }));
  return { plan, offers, offer: offers[0].offer, price: offers[0].price };
}

const DAILY_GB_NEED: Record<"daily1" | "daily2" | "daily3", number> = { daily1: 1, daily2: 2, daily3: 3 };

export function meetsDataNeed(data: DataAllowance, days: number, need: DataNeed): boolean {
  if (need === "any") return true;
  if (need === "unlimited") return data.kind === "unlimited";
  const required = DAILY_GB_NEED[need];
  switch (data.kind) {
    case "unlimited":
      return true;
    case "daily":
      return data.gb >= required;
    case "total":
      return data.gb / days >= required;
  }
}

// 일정을 덮는 요금제 중 조건에 맞는 것만, 같은 시리즈(판매처·데이터 유형)는 가장 싼 1개로 묶어 가격순 정렬.
// 정렬은 가격만 기준 — 제휴 여부는 순위에 영향을 주지 않음
function matchPlans(plans: TelecomPlan[], days: number, filters: PlanFilters): PlanMatch[] {
  const bySeries = new Map<string, PlanMatch>();
  for (const plan of plans) {
    if (!coversTrip(plan, days)) continue;
    if (!meetsDataNeed(plan.data, days, filters.dataNeed)) continue;
    if (filters.hotspotOnly && plan.hotspot !== true) continue;
    if (filters.network !== "all" && !plan.networks.includes(filters.network)) continue;
    const match = priceMatch(plan, days);
    const current = bySeries.get(plan.seriesId);
    if (
      !current ||
      match.price < current.price ||
      (match.price === current.price && plan.validityDays < current.plan.validityDays)
    ) {
      bySeries.set(plan.seriesId, match);
    }
  }
  return [...bySeries.values()].sort((a, b) => a.price - b.price || a.plan.validityDays - b.plan.validityDays);
}

export const matchEsimPlans = (days: number, filters: PlanFilters) => matchPlans(ESIM_PLANS, days, filters);

// 로밍에 같은 조건 상품이 없을 때 가장 가까운 조건부터 차례로 완화 (무제한 → 하루 3GB → 2GB → 1GB → 전체)
const ROAMING_FALLBACK: Record<DataNeed, DataNeed[]> = {
  unlimited: ["unlimited", "daily3", "daily2", "daily1", "any"],
  daily3: ["daily3", "daily2", "daily1", "any"],
  daily2: ["daily2", "daily1", "any"],
  daily1: ["daily1", "any"],
  any: ["any"],
};

export interface RoamingBaseline extends PlanMatch {
  basis: DataNeed; // 실제로 비교에 쓴 데이터 조건 (요청 조건과 다르면 화면에 표시)
}

// 로밍 기준선: 같은(없으면 가장 가까운) 데이터 조건의 통신사 로밍 최저가
export function cheapestRoaming(days: number, dataNeed: DataNeed): RoamingBaseline | null {
  for (const need of ROAMING_FALLBACK[dataNeed]) {
    const match = matchPlans(ROAMING_PLANS, days, { ...DEFAULT_FILTERS, dataNeed: need })[0];
    if (match) return { ...match, basis: need };
  }
  return null;
}

export function describeData(data: DataAllowance): string {
  switch (data.kind) {
    case "unlimited":
      return data.note ? `무제한 (${data.note})` : "무제한";
    case "daily":
      return data.afterCap ? `매일 ${data.gb}GB · 소진 후 ${data.afterCap}` : `매일 ${data.gb}GB`;
    case "total":
      return `총 ${data.gb}GB`;
  }
}

export const ESIM_PROVIDER_COUNT = new Set(ESIM_PLANS.map((p) => p.provider)).size;
export const ESIM_PLAN_COUNT = ESIM_PLANS.length;
