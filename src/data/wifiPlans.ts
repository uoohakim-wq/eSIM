// ── 일본 포켓 와이파이 정적 요금표 ──────────────────────────────────────
// 판매처 공식 페이지에서 확인한 1대 1일 대여료만 입력 (2026-11-30 확인).
// 선택 보험·택배비·배송비 제외. 1대를 일행이 나눠 쓰므로 1인 금액 = 대여료 ÷ 인원.
import { FX_JPY_KRW } from "@/data/japanData";
import type { DataAllowance } from "@/data/esimPlans";

export type WifiPickup = "korea" | "japan";

export const PICKUP_LABELS: Record<WifiPickup, string> = {
  korea: "한국 공항·택배 수령",
  japan: "일본 공항 수령",
};

export interface WifiPlan {
  id: string;
  provider: string;
  name: string;
  data: DataAllowance;
  pickup: WifiPickup;
  dailyKrw: number; // 1대 1일 (외화 상품은 환산값)
  discount: { fromDay: number; dailyKrw: number } | null; // 장기 할인 단가
  originalPrice: { currency: "JPY"; amountPerDay: number } | null;
  url: string;
  isAffiliate: boolean;
  checkedAt: string;
  promo: boolean;
  note: string | null;
}

const jpy = (amount: number) => Math.round((amount * FX_JPY_KRW.per100) / 100 / 10) * 10;

const DOSIRAK_URL = "https://www.wifidosirak.com/v3/oversea_price";
const GLOBAL_WIFI_URL = "https://www.globalwifi.co.kr/guide/japan";
const NINJA_URL = "https://ninjawifi.com/en";

export const WIFI_PLANS: WifiPlan[] = [
  {
    id: "dosirak-unl",
    provider: "와이파이도시락",
    name: "일본 무제한",
    data: { kind: "unlimited", note: "초과 시 속도 제한" },
    pickup: "korea",
    dailyKrw: 4900,
    discount: { fromDay: 6, dailyKrw: 3900 },
    originalPrice: null,
    url: DOSIRAK_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "선택 안심플랜 하루 990원 별도",
  },
  {
    id: "dosirak-2gb",
    provider: "와이파이도시락",
    name: "일본 매일 2GB",
    data: { kind: "daily", gb: 2, afterCap: null },
    pickup: "korea",
    dailyKrw: 3200,
    discount: { fromDay: 6, dailyKrw: 2600 },
    originalPrice: null,
    url: DOSIRAK_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "선택 안심플랜 하루 990원 별도",
  },
  {
    id: "globalwifi-unl",
    provider: "글로벌와이파이",
    name: "일본 무제한",
    data: { kind: "unlimited", note: null },
    pickup: "korea",
    dailyKrw: 5000,
    discount: null,
    originalPrice: null,
    url: GLOBAL_WIFI_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "선택 안심보상 하루 1,100원~ 별도",
  },
  {
    id: "globalwifi-3gb",
    provider: "글로벌와이파이",
    name: "일본 매일 3GB",
    data: { kind: "daily", gb: 3, afterCap: null },
    pickup: "korea",
    dailyKrw: 3900,
    discount: null,
    originalPrice: null,
    url: GLOBAL_WIFI_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "선택 안심보상 하루 1,100원~ 별도",
  },
  {
    id: "klook-ninja-unl",
    provider: "Klook",
    name: "일본 무제한 (NINJA WiFi)",
    data: { kind: "unlimited", note: null },
    pickup: "japan",
    dailyKrw: 2400, // 정가 기준 (확인 시점 할인가 2,300원)
    discount: null,
    originalPrice: null,
    url: "https://klook.tp.st/HQQytOl3", // Travelpayouts 제휴 링크 (→ klook.com/ko/activity/16399)
    isAffiliate: true,
    checkedAt: "2026-11-30",
    promo: false,
    note: "수령 공항·날짜에 따라 가격이 달라요",
  },
  {
    id: "ninja-1gb",
    provider: "NINJA WiFi",
    name: "매일 1GB",
    data: { kind: "daily", gb: 1, afterCap: null },
    pickup: "japan",
    dailyKrw: jpy(440),
    discount: null,
    originalPrice: { currency: "JPY", amountPerDay: 440 },
    url: NINJA_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "호텔 배송·택배 반납 시 각 550엔",
  },
  {
    id: "ninja-unl",
    provider: "NINJA WiFi",
    name: "Infinite 무제한 (소프트뱅크)",
    data: { kind: "unlimited", note: null },
    pickup: "japan",
    dailyKrw: jpy(1980),
    discount: null,
    originalPrice: { currency: "JPY", amountPerDay: 1980 },
    url: NINJA_URL,
    isAffiliate: false,
    checkedAt: "2026-11-30",
    promo: false,
    note: "호텔 배송·택배 반납 시 각 550엔",
  },
];

// 1대 대여료 (장기 할인 단가 반영)
export function wifiTripTotal(plan: WifiPlan, days: number): number {
  if (!plan.discount) return plan.dailyKrw * days;
  const fullDays = Math.min(days, plan.discount.fromDay - 1);
  return fullDays * plan.dailyKrw + Math.max(0, days - fullDays) * plan.discount.dailyKrw;
}

export const WIFI_PROVIDERS = [...new Set(WIFI_PLANS.map((p) => p.provider))];
