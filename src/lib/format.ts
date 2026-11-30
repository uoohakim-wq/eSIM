// 서버(빌드 머신)와 브라우저 로케일이 달라도 같은 문자열이 나오도록 ko-KR 고정 → hydration 불일치 방지
export const formatNumber = (n: number) => Math.round(n).toLocaleString("ko-KR");

export const formatWon = (n: number) => `${formatNumber(n)}원`;

// 예: 81,600 → "약 8.2만 원", 1,280,000 → "약 128만 원"
export function formatKoreanApprox(n: number): string {
  if (n < 10_000) return `약 ${formatWon(n)}`;
  const man = Math.round(n / 1_000) / 10;
  return `약 ${man.toLocaleString("ko-KR")}만 원`;
}

// 예: 180,000 → "18만 원"
export function formatManWon(n: number): string {
  if (n < 10_000) return formatWon(n);
  return `${(Math.round(n / 1_000) / 10).toLocaleString("ko-KR")}만 원`;
}

export const formatNightsDays = (days: number) => `${days - 1}박 ${days}일`;

export const roundTo10 = (n: number) => Math.round(n / 10) * 10;
