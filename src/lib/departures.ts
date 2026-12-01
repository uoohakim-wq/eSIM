import {
  DEPARTURE_WINDOW,
  PEAK_PERIODS,
  WEEKEND_DEPARTURE_DAYS,
  type InhouseProduct,
} from "@/data/products";

export interface Surcharge {
  label: string;
  amount: number; // 1인 기준
}

export interface Departure {
  date: string; // YYYY-MM-DD
  weekday: number; // 0=일요일
  surcharges: Surcharge[];
  adultPrice: number;
  childPrice: number | null; // null = 문의
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

// 날짜 문자열은 시간대 영향을 받지 않도록 UTC 기준으로만 계산
const toUtc = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};
const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (dt: Date) => `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;

export const weekdayOf = (iso: string) => toUtc(iso).getUTCDay();

export function addDaysIso(iso: string, n: number): string {
  const dt = toUtc(iso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return toIso(dt);
}

// 두 날짜 사이 일수 (b - a)
export const diffDaysIso = (a: string, b: string) => Math.round((toUtc(b).getTime() - toUtc(a).getTime()) / 86_400_000);

// "12월 5일 (토)"
export function formatDepartureDate(iso: string): string {
  const dt = toUtc(iso);
  return `${dt.getUTCMonth() + 1}월 ${dt.getUTCDate()}일 (${WEEKDAY_LABELS[dt.getUTCDay()]})`;
}

function surchargesFor(product: InhouseProduct, iso: string): Surcharge[] {
  const list: Surcharge[] = [];
  const peak = PEAK_PERIODS.find((p) => iso >= p.from && iso <= p.to);
  if (peak && product.pricing.peakSurcharge > 0) list.push({ label: peak.label, amount: product.pricing.peakSurcharge });
  if (WEEKEND_DEPARTURE_DAYS.includes(weekdayOf(iso)) && product.pricing.weekendSurcharge > 0) {
    list.push({ label: "주말(금·토) 출발", amount: product.pricing.weekendSurcharge });
  }
  return list;
}

// 출발 가능 기간의 모든 날짜별 1인 요금 (기본가 + 추가 요금)
export function getDepartures(product: InhouseProduct): Departure[] {
  const result: Departure[] = [];
  for (let iso = DEPARTURE_WINDOW.from; iso <= DEPARTURE_WINDOW.to; iso = addDaysIso(iso, 1)) {
    const surcharges = surchargesFor(product, iso);
    const extra = surcharges.reduce((sum, s) => sum + s.amount, 0);
    result.push({
      date: iso,
      weekday: weekdayOf(iso),
      surcharges,
      adultPrice: product.pricePerPerson + extra,
      childPrice: product.childPricePerPerson === null ? null : product.childPricePerPerson + extra,
    });
  }
  return result;
}

export function priceRange(product: InhouseProduct): { min: number; max: number } {
  const prices = getDepartures(product).map((d) => d.adultPrice);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

export interface TripTotal {
  adultsTotal: number;
  childrenTotal: number;
  total: number;
  deposit: number;
  balance: number;
  childPriceUnknown: boolean; // 아동 요금 문의 상품에 아동이 포함된 경우
}

export function tripTotal(product: InhouseProduct, departure: Departure, adults: number, children: number): TripTotal {
  const adultsTotal = departure.adultPrice * adults;
  const childPriceUnknown = children > 0 && departure.childPrice === null;
  const childrenTotal = departure.childPrice === null ? 0 : departure.childPrice * children;
  const total = adultsTotal + childrenTotal;
  const deposit = product.depositPerPerson * (adults + children);
  return { adultsTotal, childrenTotal, total, deposit, balance: Math.max(0, total - deposit), childPriceUnknown };
}
