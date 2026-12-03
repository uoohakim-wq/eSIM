declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type AnalyticsParams = Record<string, string | number | boolean>;

// GA4 커스텀 이벤트 (gtag가 없으면 아무 동작 안 함 — 광고 차단기 등)
// - affiliate_click: { city, days, people, button_type, placement, (eSIM 목록) provider, plan_id, rank, is_affiliate }
// - compare_search:  { section: esim | rental, placement, city, days, people } (조회하기)
// - contact_click:   { channel, placement } (문의하기)
// - telecom_switch:  { from: esim_wifi_hint, city, days, people, saving } (eSIM 목록의 와이파이 추천에서 전환)
// - share_click:     { method: web_share | clipboard, city, days, people } (조건 공유하기)
// - inhouse_click:   { type: quote | product_cta | product_open | booking, ... }
export function trackEvent(name: string, params: AnalyticsParams = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}
