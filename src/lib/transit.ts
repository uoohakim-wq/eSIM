import { FX_JPY_KRW, POCKET_WIFI, RENTAL_RATES, type CityData, type RentalCarClassKey } from "@/data/japanData";
import { roundTo10 } from "@/lib/format";

export const jpyToKrw = (jpy: number) => roundTo10((jpy * FX_JPY_KRW.per100) / 100);

// 렌터카 1대 1일 참고가(원): 공식 정가+CDW 중앙값 × 지역 보정
export const rentalDailyKrw = (city: CityData, key: RentalCarClassKey) =>
  jpyToKrw(RENTAL_RATES.jpyPerDay[key] * city.rentalFactor.value);

// 포켓 와이파이 1대 대여료(원): 할인 시작일부터 낮은 단가
export function pocketWifiTotalKrw(days: number): number {
  const fullDays = Math.min(days, POCKET_WIFI.discountFromDay - 1);
  const discountedDays = Math.max(0, days - fullDays);
  return fullDays * POCKET_WIFI.dailyKrw + discountedDays * POCKET_WIFI.discountedDailyKrw;
}

// 체류 일수를 덮는 시내 패스 최저 조합 (예: 3일 → 72시간권 1장, 4일 → 72시간 + 24시간)
export function minPassCostJpy(options: { days: number; jpy: number }[], days: number): number {
  if (days <= 0) return 0;
  const cost = new Array<number>(days + 1).fill(Number.POSITIVE_INFINITY);
  cost[0] = 0;
  for (let d = 1; d <= days; d++) {
    for (const o of options) {
      cost[d] = Math.min(cost[d], cost[Math.max(0, d - o.days)] + o.jpy);
    }
  }
  return cost[days];
}

export interface TransitQuote {
  passDays: number;
  airportRoundTripJpy: number;
  passJpy: number;
  totalJpy: number;
  totalKrw: number; // 1인 여행 전체
}

// 1인 이동비 = 공항↔시내 편도 × 2 + 시내 패스 (여행 일수 - 1일분)
export function transitQuote(city: CityData, tripDays: number): TransitQuote {
  const passDays = Math.max(1, tripDays - 1);
  const airportRoundTripJpy = city.transit.airport.jpy * 2;
  const passJpy = minPassCostJpy(city.transit.pass.options, passDays);
  const totalJpy = airportRoundTripJpy + passJpy;
  return { passDays, airportRoundTripJpy, passJpy, totalJpy, totalKrw: jpyToKrw(totalJpy) };
}
