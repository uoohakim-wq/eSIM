// ── 일본 eSIM·로밍 요금제 정적 요금표 ──────────────────────────────────────
import autoPrices from "@/data/auto/esim-prices.json";
// 판매처 공식 페이지(또는 그 페이지가 불러오는 판매처 자체 데이터)에서 확인한 가격만 입력.
// 제3자 집계 사이트에만 있는 가격은 넣지 않음. 요금제마다 확인일(checkedAt)을 남김.
// 갱신 주기: 주 1회 권장 (프로모션 가격은 promo: true)

export type NetworkKey = "docomo" | "softbank" | "kddi";

export const NETWORK_LABELS: Record<NetworkKey, string> = {
  docomo: "도코모",
  softbank: "소프트뱅크",
  kddi: "KDDI(au)",
};

export type DataAllowance =
  | { kind: "total"; gb: number }
  | { kind: "daily"; gb: number; afterCap: string | null } // afterCap: 소진 후 속도 (예: "384kbps")
  | { kind: "unlimited"; note: string | null }; // note: 테더링 한도 등 판매처 명시 조건

// 같은 요금제를 파는 판매 채널 (다나와식: 요금제 1개 = 채널별 가격 여러 개)
export type ChannelKey = "direct" | "coupang" | "naver";

export const CHANNEL_LABELS: Record<ChannelKey, string> = {
  direct: "공식몰",
  coupang: "쿠팡",
  naver: "네이버",
};

export interface PlanOffer {
  channel: ChannelKey;
  priceKRW: number; // 그 채널의 원화 판매가 (외화 상품은 아래 환율로 환산한 값)
  originalPrice: { currency: "USD"; amount: number } | null;
  url: string; // 링크가 가는 곳의 가격과 priceKRW가 반드시 같아야 함
  isAffiliate: boolean;
  checkedAt: string; // YYYY-MM-DD
  promo: boolean; // 기간 한정 할인가 여부
  optionName?: string; // 상품 링크가 다른 옵션으로 열릴 때, 판매 페이지에서 골라야 할 옵션 이름
}

export interface TelecomPlan {
  id: string;
  provider: string;
  seriesId: string; // 같은 판매처·같은 데이터 유형 묶음 (일수만 다른 상품끼리 같은 값)
  name: string;
  validityDays: number;
  dailyRate: boolean; // true면 1일 단가 상품 → 여행 일수만큼 곱해서 계산
  data: DataAllowance;
  networks: NetworkKey[]; // 확인 못 하면 빈 배열
  hotspot: boolean | null; // 테더링 허용 여부 (null = 확인 불가)
  offers: PlanOffer[]; // 1개 이상
  sourceName?: string; // 판매처가 쓰는 원래 상품명 (대조용)
}

// 외화 요금제 원화 환산 기준: 2026-11-27 USD/KRW 종가 1,334.5원 → 1,335원 (카드 해외결제 수수료 별도)
export const FX_USD_KRW = { rate: 1335, checkedAt: "2026-11-27" };

const usdToKrw = (usd: number) => Math.round((usd * FX_USD_KRW.rate) / 10) * 10;

// ── 판매처 링크: 제휴 승인 후 url을 제휴 링크로 바꾸고 isAffiliate: true ──────
// 제휴: Airalo·Saily(Travelpayouts 연결 완료), Holafly(자체), Nomad(Refersion) / 도시락·로밍도깨비·말톡은 공개 프로그램 없음
const PROVIDER_LINKS = {
  // Travelpayouts 제휴 링크 (→ airalo.com/japan-esim)
  airalo: { url: "https://airalo.tp.st/mstIIHTp", isAffiliate: true },
  // Travelpayouts 제휴 링크 (→ saily.com/ko/esim-japan) — 공식 요금 확보 후 요금제 추가 시 사용
  saily: { url: "https://saily.tp.st/QcxMiZP4", isAffiliate: true },
  holafly: { url: "https://esim.holafly.com/esim-japan/", isAffiliate: false },
  nomad: { url: "https://www.nomadesim.com/japan-esim", isAffiliate: false },
  dosirak: { url: "https://dosirakesim.com/Product/List?cId=JPN", isAffiliate: false },
  rokebi: { url: "https://www.rokebi.com/store", isAffiliate: false },
  // 쿠팡 파트너스 링크 (쿠팡 트래블 상품, 옵션 지정 링크 → 링크 옵션 가격과 아래 가격이 같아야 함)
  theblankCoupang4d: { url: "https://link.coupang.com/a/i68C0euuVU", isAffiliate: true },
  // 도시락eSIM 쿠팡 트래블 상품 링크 (첫 옵션 '매일 500MB 로컬망 1일권'으로 열림 → 화면에 고를 옵션 이름 안내)
  dosirakCoupang: { url: "https://link.coupang.com/a/jaT0LZsbZI", isAffiliate: true },
  maaltalk: { url: "https://store.maaltalk.com/goods/goods_view.php?goodsNo=1000000265", isAffiliate: false },
  skt: { url: "https://m.tworld.co.kr/product/roaming/fee-info", isAffiliate: false },
  kt: { url: "https://m.globalroaming.kt.com/product/data/main", isAffiliate: false },
  lguZeroPremium: { url: "https://www.lguplus.com/plan/roaming/gnr/LRZ0003095", isAffiliate: false },
  lguAsiaPass: { url: "https://www.lguplus.com/plan/roaming/gnr/LRZ1007732", isAffiliate: false },
} satisfies Record<string, { url: string; isAffiliate: boolean }>;

type LinkKey = keyof typeof PROVIDER_LINKS;

type DayPrices = [days: number, amount: number][];

interface SeriesSpec {
  provider: string;
  link: LinkKey;
  seriesId: string;
  label: string;
  data: DataAllowance;
  networks: NetworkKey[];
  hotspot: boolean | null;
  currency?: "USD";
  promoDays?: number[]; // 공식몰에서 이 일수 상품만 기간 한정 할인가
  checkedAt?: string;
}

// 쿠팡·네이버 등 다른 채널 가격 (같은 요금제·같은 일수일 때만 연결)
export interface ChannelSpec {
  channel: Exclude<ChannelKey, "direct">;
  url: string; // 제휴 링크 (쿠팡 파트너스·네이버 쇼핑 커넥트로 생성)
  isAffiliate: boolean;
  prices: ChannelDayPrices;
  promoDays?: number[];
  checkedAt: string;
  optionName?: (days: number) => string; // 상품 링크일 때 판매 페이지 옵션 이름
}

// [일수, 가격, 그 일수 옵션 전용 링크(없으면 ChannelSpec.url)]
type ChannelDayPrices = [days: number, amount: number, url?: string][];

// 일수별 가격표 → 요금제 목록. 공식몰 가격(prices)과 채널 가격(channels)을 일수 기준으로 묶음
function series(spec: SeriesSpec, prices: DayPrices, channels: ChannelSpec[] = []): TelecomPlan[] {
  const link = PROVIDER_LINKS[spec.link];
  const allDays = [...new Set([...prices, ...channels.flatMap((c) => c.prices)].map(([d]) => d))].sort((a, b) => a - b);

  return allDays.map((days) => {
    const offers: PlanOffer[] = [];
    const direct = prices.find(([d]) => d === days);
    if (direct) {
      const amount = direct[1];
      offers.push({
        channel: "direct",
        priceKRW: spec.currency === "USD" ? usdToKrw(amount) : amount,
        originalPrice: spec.currency === "USD" ? { currency: "USD", amount } : null,
        url: link.url,
        isAffiliate: link.isAffiliate,
        checkedAt: spec.checkedAt ?? "2026-11-30",
        promo: spec.promoDays?.includes(days) ?? false,
      });
    }
    for (const c of channels) {
      const hit = c.prices.find(([d]) => d === days);
      if (!hit) continue;
      offers.push({
        channel: c.channel,
        priceKRW: hit[1],
        originalPrice: null,
        url: hit[2] ?? c.url,
        isAffiliate: c.isAffiliate,
        checkedAt: c.checkedAt,
        promo: c.promoDays?.includes(days) ?? false,
        optionName: c.optionName?.(days),
      });
    }
    return {
      id: `${spec.seriesId}-${days}d`,
      provider: spec.provider,
      seriesId: spec.seriesId,
      name: `${spec.label} ${days}일`,
      validityDays: days,
      dailyRate: false,
      data: spec.data,
      networks: spec.networks,
      hotspot: spec.hotspot,
      offers,
    };
  });
}

const UNLIMITED: DataAllowance = { kind: "unlimited", note: null };
const DAILY_1GB_384: DataAllowance = { kind: "daily", gb: 1, afterCap: "384kbps" };
const DAILY_3GB: DataAllowance = { kind: "daily", gb: 3, afterCap: null };
const ALL_DAYS = (p: number[]): [number, number][] => [3, 4, 5, 7, 14].map((d, i) => [d, p[i]] as [number, number]);

// 수동 확인 요금표 (자동 수집이 없는 판매처 + 자동 수집 실패 시 대체용)
const MANUAL_ESIM_PLANS: TelecomPlan[] = [
  // ── 글로벌 판매처 ──
  ...series(
    { provider: "Airalo", link: "airalo", seriesId: "airalo-unl", label: "Moshi Moshi 무제한", data: UNLIMITED, networks: ["softbank"], hotspot: null, currency: "USD" },
    [[3, 11.5], [5, 17], [7, 26.5], [10, 34.5], [15, 48]],
  ),
  ...series(
    { provider: "Holafly", link: "holafly", seriesId: "holafly-unl", label: "일본 무제한", data: { kind: "unlimited", note: "핫스팟 하루 1GB" }, networks: ["kddi", "softbank"], hotspot: true, currency: "USD" },
    [[3, 11.9], [5, 20.5], [7, 27.5], [10, 36.5], [15, 50.5]],
  ),
  ...series(
    { provider: "Nomad", link: "nomad", seriesId: "nomad-unl", label: "일본 무제한", data: UNLIMITED, networks: ["kddi", "softbank"], hotspot: true },
    [[3, 19092], [5, 31241], [7, 43390], [15, 71160]],
  ),
  ...series(
    { provider: "Nomad", link: "nomad", seriesId: "nomad-1gb", label: "일본 1GB", data: { kind: "total", gb: 1 }, networks: ["kddi", "softbank"], hotspot: true },
    [[7, 5340]],
  ),
  ...series(
    { provider: "Nomad", link: "nomad", seriesId: "nomad-5gb", label: "일본 5GB", data: { kind: "total", gb: 5 }, networks: ["kddi", "softbank"], hotspot: true },
    [[30, 13351]],
  ),
  ...series(
    { provider: "Nomad", link: "nomad", seriesId: "nomad-10gb", label: "일본 10GB", data: { kind: "total", gb: 10 }, networks: ["kddi", "softbank"], hotspot: true, promoDays: [30] },
    [[30, 24699]],
  ),

  // ── 도시락eSIM (판매처 상품 데이터 기준, 전 요금제 테더링 가능) ──
  ...series(
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-roam-unl", label: "일본 무제한 (로밍망)", data: UNLIMITED, networks: ["kddi", "softbank"], hotspot: true },
    ALL_DAYS([8400, 10900, 13700, 18700, 43500]),
  ),
  ...series(
    // 소프트뱅크 로컬 20% 할인 이벤트: 2026-09-08 ~ 2026-12-31
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-sb-local-unl", label: "로컬 5G 무제한 (소프트뱅크)", data: UNLIMITED, networks: ["softbank"], hotspot: true, promoDays: [3, 4, 5, 7, 14] },
    ALL_DAYS([7920, 10240, 12560, 20800, 45040]),
  ),
  ...series(
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-kddi-local-unl", label: "로컬 무제한 (KDDI)", data: { kind: "unlimited", note: "테더링 3GB" }, networks: ["kddi"], hotspot: true },
    ALL_DAYS([9800, 12600, 15000, 20300, 44500]),
  ),
  ...series(
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-roam-1gb", label: "매일 1GB (로밍망)", data: DAILY_1GB_384, networks: ["kddi", "softbank"], hotspot: true },
    ALL_DAYS([2100, 2700, 3500, 4700, 9600]),
  ),
  ...series(
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-roam-3gb", label: "매일 3GB (로밍망)", data: DAILY_3GB, networks: ["kddi", "softbank"], hotspot: true },
    ALL_DAYS([4600, 6100, 7700, 10600, 25400]),
  ),
  ...series(
    { provider: "도시락eSIM", link: "dosirak", seriesId: "dosirak-sb-local-1gb", label: "로컬 매일 1GB (소프트뱅크)", data: { kind: "daily", gb: 1, afterCap: "128kbps" }, networks: ["softbank"], hotspot: true, promoDays: [3, 4, 5, 7, 14] },
    ALL_DAYS([2080, 2560, 3200, 5200, 9920]),
  ),

  // ── 로밍도깨비 (판매처 상품 데이터 기준, 14일 상품은 확인 불확실해 제외) ──
  ...series(
    { provider: "로밍도깨비", link: "rokebi", seriesId: "rokebi-1gb", label: "일본 매일 1GB", data: DAILY_1GB_384, networks: ["kddi", "softbank"], hotspot: null },
    [[3, 3000], [4, 4100], [5, 5600], [7, 8600]],
  ),
  ...series(
    { provider: "로밍도깨비", link: "rokebi", seriesId: "rokebi-3gb", label: "일본 매일 3GB", data: DAILY_3GB, networks: ["kddi", "softbank"], hotspot: null },
    [[3, 5900], [4, 7600], [5, 9900], [7, 15900]],
  ),
  ...series(
    { provider: "로밍도깨비", link: "rokebi", seriesId: "rokebi-allday-unl", label: "올데이 무제한", data: UNLIMITED, networks: [], hotspot: null },
    [[3, 8600], [4, 11200], [5, 14000], [7, 19000]],
  ),
  ...series(
    { provider: "로밍도깨비", link: "rokebi", seriesId: "rokebi-sb-local-unl", label: "로컬 올데이 무제한 (소프트뱅크)", data: UNLIMITED, networks: ["softbank"], hotspot: null },
    [[3, 9900], [4, 13000], [5, 15900], [7, 21800]],
  ),
  ...series(
    { provider: "로밍도깨비", link: "rokebi", seriesId: "rokebi-kddi-local-unl", label: "로컬 올데이 무제한 (KDDI)", data: UNLIMITED, networks: ["kddi"], hotspot: null, promoDays: [3, 4, 5] },
    [[3, 9800], [4, 12600], [5, 15000], [7, 20300]],
  ),

  // ── 말톡 (판매처 상품 옵션 가격 기준) ──
  ...series(
    { provider: "말톡", link: "maaltalk", seriesId: "maaltalk-sb-unl", label: "소프트뱅크 5G 무제한", data: UNLIMITED, networks: ["softbank"], hotspot: null },
    [[3, 8900], [4, 11400], [5, 13800], [7, 19200]],
  ),
  ...series(
    { provider: "말톡", link: "maaltalk", seriesId: "maaltalk-kddi-unl", label: "KDDI 5G 무제한", data: UNLIMITED, networks: ["kddi"], hotspot: null },
    ALL_DAYS([9800, 12600, 15000, 21300, 38200]),
  ),
  ...series(
    { provider: "말톡", link: "maaltalk", seriesId: "maaltalk-sb-1gb", label: "소프트뱅크 5G 매일 1GB", data: { kind: "daily", gb: 1, afterCap: null }, networks: ["softbank"], hotspot: null },
    ALL_DAYS([2400, 2900, 3600, 5100, 10000]),
  ),
  ...series(
    { provider: "말톡", link: "maaltalk", seriesId: "maaltalk-sb-3gb", label: "소프트뱅크 5G 매일 3GB", data: DAILY_3GB, networks: ["softbank"], hotspot: null },
    ALL_DAYS([4900, 6700, 8100, 11000, 25800]),
  ),
  ...series(
    { provider: "말톡", link: "maaltalk", seriesId: "maaltalk-docomo-1gb", label: "도코모 매일 1GB", data: { kind: "daily", gb: 1, afterCap: null }, networks: ["docomo"], hotspot: null },
    [[3, 4000], [5, 6000], [7, 7900]],
  ),

  // ── 쿠팡 단독 판매 (쿠팡 트래블 상품 페이지 옵션 가격 기준) ──
  ...series(
    { provider: "더블랭크", link: "theblankCoupang4d", seriesId: "theblank-unl", label: "일본 완전무제한 (매일 01시 리셋)", data: UNLIMITED, networks: [], hotspot: null },
    [],
    [{ channel: "coupang", url: PROVIDER_LINKS.theblankCoupang4d.url, isAffiliate: true, prices: [[4, 9820]], checkedAt: "2026-12-01" }],
  ),
];

// ── 자동 수집 요금표 (scripts/refresh-prices.mjs, GitHub Actions 3시간마다) ──────────
// 판매처별로 수집 데이터가 있으면 수동 요금표 대신 사용
interface AutoPlan {
  provider: string;
  seriesKey: string;
  label: string;
  days: number;
  data: DataAllowance;
  networks: NetworkKey[];
  hotspot: boolean | null;
  priceKRW: number;
  listKRW: number;
  url: string;
  sourceName?: string;
}
interface AutoSource {
  status: string;
  fetchedAt: string | null;
  plans: AutoPlan[];
}

const autoSources = Object.values((autoPrices as { sources: Record<string, AutoSource> }).sources).filter(
  (s) => s.plans.length > 0,
);

// 자동 수집 요금제에 붙이는 다른 판매 채널 (수동 확인 — 수집 대상 아님)
// 도시락eSIM 쿠팡 트래블: '로컬망'(KDDI 표기 없음) = 로컬 소프트뱅크. 20% 즉시할인 적용가 (2026-12-03 상품 페이지 옵션 목록 확인)
// 2~6일(매일 3GB는 2~7일)은 공식몰과 같고, 그 이상은 공식몰보다 10~70원 쌈
const dosirakCoupang = (optionLabel: string, prices: ChannelDayPrices): ChannelSpec => ({
  channel: "coupang",
  url: PROVIDER_LINKS.dosirakCoupang.url,
  isAffiliate: true,
  prices,
  promoDays: prices.map(([d]) => d),
  checkedAt: "2026-12-03",
  optionName: (days) => `일본 ${optionLabel} 로컬망 ${days}일권`,
});
// [2일, 3일, …, 14일] 가격 → 일수별 가격표
const days2to14 = (amounts: number[]): ChannelDayPrices => amounts.map((amount, i) => [i + 2, amount]);
const AUTO_CHANNELS: Record<string, ChannelSpec[]> = {
  "dosirak-로컬 소프트뱅크 매일 1GB": [
    dosirakCoupang("매일 1GB", days2to14([1520, 2080, 2560, 3200, 3680, 5170, 5770, 6600, 7500, 8100, 8850, 9370, 9900])),
  ],
  "dosirak-로컬 소프트뱅크 매일 2GB": [
    dosirakCoupang("매일 2GB", days2to14([2400, 3440, 4400, 5280, 6240, 9150, 10270, 11470, 12600, 13800, 15150, 16200, 17400])),
  ],
  "dosirak-로컬 소프트뱅크 매일 3GB": [
    dosirakCoupang("매일 3GB", days2to14([3360, 4720, 6160, 7840, 9200, 13200, 15000, 16870, 18600, 20170, 21970, 23700, 25650])),
  ],
  "dosirak-로컬 소프트뱅크 매일 5GB": [
    dosirakCoupang("매일 5GB", days2to14([4240, 6160, 7920, 9920, 12000, 17170, 19350, 21750, 24450, 27070, 29550, 32100, 34270])),
  ],
  "dosirak-로컬 소프트뱅크 완전 무제한": [
    dosirakCoupang("무제한", days2to14([7600, 7920, 10240, 12560, 14320, 20770, 23770, 27370, 30750, 35250, 39070, 43650, 45000])),
  ],
};

// 수동 채널 가격은 확인 후 7일이 지나면 숨김 (할인 종료 등으로 틀린 가격이 남지 않게).
// 기준 시각은 가장 최근 자동 수집 시각 → 빌드·브라우저 모두 같은 결과
const CHANNEL_MAX_AGE_DAYS = 7;
const LATEST_AUTO_DATE = autoSources.map((s) => s.fetchedAt?.slice(0, 10)).filter(Boolean).sort().at(-1) ?? null;
const isFreshChannel = (checkedAt: string) =>
  !LATEST_AUTO_DATE || (Date.parse(LATEST_AUTO_DATE) - Date.parse(checkedAt)) / 86_400_000 <= CHANNEL_MAX_AGE_DAYS;

function channelOffers(seriesKey: string, days: number): PlanOffer[] {
  return (AUTO_CHANNELS[seriesKey] ?? []).flatMap((c) => {
    const hit = c.prices.find(([d]) => d === days);
    if (!hit || !isFreshChannel(c.checkedAt)) return [];
    return [
      {
        channel: c.channel,
        priceKRW: hit[1],
        originalPrice: null,
        url: hit[2] ?? c.url,
        isAffiliate: c.isAffiliate,
        checkedAt: c.checkedAt,
        promo: c.promoDays?.includes(days) ?? false,
        optionName: c.optionName?.(days),
      },
    ];
  });
}

const AUTO_ESIM_PLANS: TelecomPlan[] = autoSources.flatMap((source) =>
  source.plans.map((p) => ({
    id: `${p.seriesKey}-${p.days}d`,
    provider: p.provider,
    seriesId: p.seriesKey,
    name: `${p.label} ${p.days}일`,
    validityDays: p.days,
    dailyRate: false,
    data: p.data,
    networks: p.networks,
    hotspot: p.hotspot,
    sourceName: p.sourceName,
    offers: [
      {
        channel: "direct" as const,
        priceKRW: p.priceKRW,
        originalPrice: null,
        url: p.url,
        isAffiliate: false,
        checkedAt: source.fetchedAt ?? "",
        promo: p.priceKRW < p.listKRW,
      },
      ...channelOffers(p.seriesKey, p.days),
    ],
  })),
);

const AUTO_PROVIDERS = new Set(AUTO_ESIM_PLANS.map((p) => p.provider));

export const ESIM_PLANS: TelecomPlan[] = [
  ...MANUAL_ESIM_PLANS.filter((p) => !AUTO_PROVIDERS.has(p.provider)),
  ...AUTO_ESIM_PLANS,
];

// 가장 최근 자동 수집 시각 (KST)
export const AUTO_PRICES_UPDATED_AT = autoSources.map((s) => s.fetchedAt).filter(Boolean).sort().at(-1) ?? null;

// ── 통신사 로밍 (비교 기준선, VAT 포함, 각 통신사 공식 페이지) ─────────────────
function roaming(
  id: string,
  provider: string,
  link: LinkKey,
  name: string,
  priceKRW: number,
  opts: { dailyRate: boolean; validityDays: number; data: DataAllowance; hotspot?: boolean | null },
): TelecomPlan {
  return {
    id,
    provider,
    seriesId: id,
    name,
    validityDays: opts.validityDays,
    dailyRate: opts.dailyRate,
    data: opts.data,
    networks: [],
    hotspot: opts.hotspot ?? null,
    offers: [
      {
        channel: "direct",
        priceKRW,
        originalPrice: null,
        url: PROVIDER_LINKS[link].url,
        isAffiliate: false,
        checkedAt: "2026-11-30",
        promo: false,
      },
    ],
  };
}

export const ROAMING_PLANS: TelecomPlan[] = [
  roaming("skt-baro-3gb", "SKT", "skt", "baro 3GB", 29000, { dailyRate: false, validityDays: 30, data: { kind: "total", gb: 3 } }),
  roaming("skt-onepass-500", "SKT", "skt", "OnePass 500 (1일)", 9900, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 0.5, afterCap: null } }),
  roaming("skt-onepass-vip", "SKT", "skt", "OnePass VIP (1일)", 19000, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 5, afterCap: "400kbps" } }),
  roaming("kt-allday-basic", "KT", "kt", "하루종일 로밍 베이직 (1일)", 11000, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 1, afterCap: null } }),
  roaming("kt-allday-plus", "KT", "kt", "하루종일 로밍 플러스 (1일)", 13000, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 2, afterCap: null } }),
  roaming("kt-allday-premium", "KT", "kt", "하루종일 로밍 프리미엄 (1일)", 15000, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 5, afterCap: "400kbps" } }),
  roaming("kt-cj-saver", "KT", "kt", "중국/일본 알뜰 로밍 5일", 25000, { dailyRate: false, validityDays: 5, data: { kind: "total", gb: 3 } }),
  roaming("kt-together-5gb", "KT", "kt", "함께 쓰는 로밍 5GB", 33000, { dailyRate: false, validityDays: 30, data: { kind: "total", gb: 5 } }),
  roaming("lgu-zero-premium", "LG U+", "lguZeroPremium", "제로 프리미엄 (1일)", 13200, { dailyRate: true, validityDays: 1, data: { kind: "daily", gb: 4, afterCap: "400kbps" }, hotspot: true }),
  roaming("lgu-asia-7gb", "LG U+", "lguAsiaPass", "아시아로밍패스 7GB", 39000, { dailyRate: false, validityDays: 30, data: { kind: "total", gb: 7 } }),
];

// 채널별 가격을 여행 일정 기준 금액으로 (1일 단가 상품은 일수만큼 곱함)
export const offerTripPrice = (plan: TelecomPlan, offer: PlanOffer, days: number) =>
  plan.dailyRate ? offer.priceKRW * days : offer.priceKRW;

// 가장 싼 채널 순으로 정렬한 가격 목록
// 동률이면 제휴 채널 우선(구매자 부담은 같음) → 공식몰 → 쿠팡 → 네이버 순. 요금제 순위는 가격으로만 정함
const CHANNEL_ORDER: ChannelKey[] = ["direct", "coupang", "naver"];
export const sortedOffers = (plan: TelecomPlan) =>
  [...plan.offers].sort(
    (a, b) =>
      a.priceKRW - b.priceKRW ||
      Number(b.isAffiliate) - Number(a.isAffiliate) ||
      CHANNEL_ORDER.indexOf(a.channel) - CHANNEL_ORDER.indexOf(b.channel),
  );

export const coversTrip = (plan: TelecomPlan, days: number) => plan.dailyRate || plan.validityDays >= days;
