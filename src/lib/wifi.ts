import { WIFI_PLANS, wifiTripTotal, type WifiPlan } from "@/data/wifiPlans";
import { meetsDataNeed, type DataNeed } from "@/lib/esim";
import { roundTo10 } from "@/lib/format";

export interface WifiMatch {
  plan: WifiPlan;
  total: number; // 1대 여행 전체 대여료
  perPerson: number; // 일행이 나눠 쓸 때 1인
}

// 데이터 조건에 맞는 포켓 와이파이를 1대 대여료가 싼 순서로 (제휴 여부는 순위에 영향 없음)
export function matchWifiPlans(days: number, people: number, dataNeed: DataNeed): WifiMatch[] {
  return WIFI_PLANS.filter((p) => meetsDataNeed(p.data, days, dataNeed))
    .map((plan) => {
      const total = wifiTripTotal(plan, days);
      return { plan, total, perPerson: roundTo10(total / people) };
    })
    .sort((a, b) => a.total - b.total);
}

// 일행이 1대를 나눠 쓸 때 기기에 필요한 데이터: 1인 하루 N GB × 인원 (하루 3GB를 넘으면 무제한)
export function sharedDataNeed(need: DataNeed, people: number): DataNeed {
  if (people <= 1 || need === "any" || need === "unlimited") return need;
  const perPersonGb = { daily1: 1, daily2: 2, daily3: 3 }[need];
  const total = perPersonGb * people;
  return total <= 3 ? (`daily${total}` as DataNeed) : "unlimited";
}
