// ── 렌터카 참고 시세 (실시간 아님) ───────────────────────────────────────────
// Trip.com 한국어 사이트 검색 결과를 사람이 보듯 공항마다 한 번 열어 기록한 1일 최저가(원).
// 기준 일정: 2027-01-13(수) 10:00 → 2027-01-16(토) 10:00, 3일 대여 · 운전자 30~60세 · 한국 면허
// 표시 가격에는 프로모션 할인이 포함될 수 있음. 월 1회 정도 다시 조사해 갱신.
export interface RentalMarketPrice {
  upTo5PerDay: number; // 5인승 이하 1일 최저
  sixPlusPerDay: number; // 6인승 이상 1일 최저 (6~7인승·8인승 이상 중 낮은 값)
  cheapest: { model: string; supplier: string };
}

export const RENTAL_MARKET = {
  source: "Trip.com",
  surveyedAt: "2026-12-02",
  tripLabel: "1월 평일 3일",
  airports: {
    HND: { upTo5PerDay: 35423, sixPlusPerDay: 51132, cheapest: { model: "토요타 야리스급 소형차", supplier: "TOKKO Rent-A-Car" } },
    NRT: { upTo5PerDay: 22525, sixPlusPerDay: 46658, cheapest: { model: "혼다 피트급 소형차", supplier: "Aura Rental" } },
    KIX: { upTo5PerDay: 14938, sixPlusPerDay: 29957, cheapest: { model: "혼다 N-ONE급 경차", supplier: "O-CAR Rental" } },
    FUK: { upTo5PerDay: 23047, sixPlusPerDay: 43532, cheapest: { model: "닛산 데이즈급 경차", supplier: "O-CAR Rental" } },
    OKA: { upTo5PerDay: 17546, sixPlusPerDay: 41427, cheapest: { model: "다이하츠 무브급 경차", supplier: "KT Car RENTAL" } },
    CTS: { upTo5PerDay: 38885, sixPlusPerDay: 66389, cheapest: { model: "토요타 야리스급 소형차(윈터 타이어)", supplier: "Clover Car Rental" } },
  } as Partial<Record<string, RentalMarketPrice>>,
};
