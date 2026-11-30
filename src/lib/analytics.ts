declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsParams = Record<string, string | number | boolean>;

// GA4 커스텀 이벤트 (NEXT_PUBLIC_GA_ID 미설정 시 아무 동작 안 함)
// - affiliate_click: { city, days, people, button_type, placement, (eSIM 목록) provider, plan_id, rank, is_affiliate }
// - compare_cta:     { section: esim | rental, placement, city, days, people }
// - inhouse_click:   { type: quote | product_cta | product_open | booking | community, ... }
export function trackEvent(name: string, params: AnalyticsParams = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
