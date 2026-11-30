export const SITE_NAME = "새로트래블"; // 서비스 워드마크 (도메인 serotravel.co.kr)
export const SITE_TAGLINE = "일본 eSIM·렌터카 가격 비교";

// 환경변수 NEXT_PUBLIC_SITE_URL이 없을 때 쓰는 기본 도메인 (미리보기 배포 등은 환경변수로 덮어씀)
const DEFAULT_SITE_URL = "https://serotravel.co.kr";
export const isServerProduction = typeof window === "undefined" && process.env.NODE_ENV === "production";

// NEXT_PUBLIC_SITE_URL 정규화: 스킴 없으면 https:// 보정, 경로·끝 슬래시 제거(origin만 사용), 형식 오류면 명확한 에러
function resolveSiteUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return DEFAULT_SITE_URL;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL 값이 올바른 URL이 아닙니다: "${value}"`);
  }
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
export const LAST_UPDATED = "2026-11-30"; // 데이터 갱신 시에만 수동 변경

export type RegionKey = "japan" | "vietnam" | "thailand" | "europe";

// ── 렌터카 차종: 인원에 맞는 인승 차량 1대 기준 ──────────────────────────
export type RentalCarClassKey = "kei" | "compact" | "minivan";

export interface RentalCarClass {
  key: RentalCarClassKey;
  label: string;
  seats: number;
  maxPeople: number; // 이 인원까지 해당 차종 1대로 계산
}

export const RENTAL_CAR_CLASSES: RentalCarClass[] = [
  { key: "kei", label: "경차", seats: 4, maxPeople: 2 },
  { key: "compact", label: "소형차", seats: 5, maxPeople: 4 },
  { key: "minivan", label: "미니밴", seats: 7, maxPeople: 6 },
];

export function getRentalCarClass(people: number): RentalCarClass {
  return RENTAL_CAR_CLASSES.find((c) => people <= c.maxPeople) ?? RENTAL_CAR_CLASSES[RENTAL_CAR_CLASSES.length - 1];
}

// ── 대중교통: 운영사 공식 요금 (엔화) ─────────────────────────────────────
// 1인 이동비 = 공항↔시내 편도 × 2 + 시내 패스(체류 일수 - 1일분, 가장 싼 조합)
// 공항 이동이 있는 첫날·마지막 날의 시내 이동은 하루치로 합쳐 계산
export const FX_JPY_KRW = { per100: 832.79, checkedAt: "2026-11-30", source: "하나은행 매매기준율" };

export interface TransitFare {
  label: string;
  jpy: number;
  url: string; // 운영사 공식 요금 페이지
}

export interface CityTransit {
  airport: TransitFare; // 공항 → 시내 편도 1인
  pass: { name: string; url: string; options: { days: number; jpy: number }[] }; // 시내 패스 (1인)
  checkedAt: string;
  note: string | null; // 도시별 계산 범위 주의
}

export interface CityData {
  slug: string;
  name: string;
  countryName: string;
  flag: string;
  region: RegionKey;
  airport: string;
  recommendCar: boolean; // 오키나와·삿포로는 렌터카 우선 추천
  transit: CityTransit;
  rentalFactor: { value: number; note: string | null }; // 지역 요금 보정 (도쿄 23구 요금 등)
  transitTip: string;
  esimTip: string;
}

// ── 렌터카: 대형 4사 공식 표준요금(정가, 24시간) + 면책보상(CDW) 중앙값, 통상기·도쿄 외 지역 ──
// 토요타·닛폰·오릭스·닛산 공식 요금표 기준 (2026-11-30 확인). 온라인 할인가는 이보다 낮고,
// 성수기는 1.1~1.2배, 홋카이도·오키나와 여름은 1.3~1.4배 → 실제 가격은 실시간 검색으로 확인
export const RENTAL_RATES = {
  jpyPerDay: { kei: 9350, compact: 10505, minivan: 23870 } satisfies Record<RentalCarClassKey, number>,
  checkedAt: "2026-11-30",
  basis: "대형 4사 정가 + 면책보상(CDW) 중앙값 · 통상기",
};

// ── 포켓 와이파이: 와이파이도시락 일본 무제한 공식 요금 (VAT 포함, 한국 수령) ──
// 6일째부터 할인 단가. 선택 보험(안심플랜 990원/일)·택배비 제외
export const POCKET_WIFI = {
  provider: "와이파이도시락",
  plan: "일본 무제한",
  dailyKrw: 4900,
  discountedDailyKrw: 3900,
  discountFromDay: 6,
  url: "https://www.wifidosirak.com/v3/oversea_price",
  isAffiliate: false,
  checkedAt: "2026-11-30",
};

export const AFFILIATE_LINKS = {
  esimGlobal: "https://example.com/your-airalo-or-saily-link", // 요금표에 맞는 eSIM이 없을 때만 쓰는 대체 링크
};

if (isServerProduction && Object.values(AFFILIATE_LINKS).some((url) => url.includes("example.com"))) {
  console.warn("[japanData] AFFILIATE_LINKS에 example.com 자리표시자 링크가 남아 있습니다.");
}

export const CITIES: CityData[] = [
  {
    slug: "tokyo",
    name: "도쿄",
    countryName: "일본",
    flag: "🇯🇵",
    region: "japan",
    airport: "나리타·하네다 공항",
    recommendCar: false,
    rentalFactor: { value: 1.17, note: "도쿄 23구·나리타 지점 요금(+17%, 토요타 기준) 반영" },
    transit: {
      airport: {
        label: "나리타 공항 → 우에노 스카이라이너",
        jpy: 2580,
        url: "https://www.keisei.co.jp/keisei/tetudou/skyliner/us/tickets/subway.php",
      },
      pass: {
        name: "도쿄 서브웨이 티켓",
        url: "https://www.tokyometro.jp/en/ticket/travel/index.html",
        options: [
          { days: 1, jpy: 1000 },
          { days: 2, jpy: 1500 },
          { days: 3, jpy: 2000 },
        ],
      },
      checkedAt: "2026-11-30",
      note: "하네다 공항은 모노레일 편도 520엔으로 더 저렴해요. 외국인 전용 스카이라이너 왕복+서브웨이 티켓 결합권도 있어요.",
    },
    transitTip: "도심 주차비가 비싸 렌터카보다 스카이라이너+메트로 패스가 압도적으로 유리합니다.",
    esimTip: "나리타 공항 도착 전 한국에서 QR 등록 후 현지 착륙 시 데이터 로밍만 켜면 즉시 개통됩니다.",
  },
  {
    slug: "osaka",
    name: "오사카",
    countryName: "일본",
    flag: "🇯🇵",
    region: "japan",
    airport: "간사이 공항",
    recommendCar: false,
    rentalFactor: { value: 1, note: null },
    transit: {
      airport: {
        label: "간사이 공항 → 난바 라피트 (디지털 티켓)",
        jpy: 1410,
        url: "https://www.nankai.co.jp/en_railway/ticket/rapit",
      },
      pass: {
        name: "오사카 메트로 엔조이 에코 카드 (평일)",
        url: "https://subway.osakametro.co.jp/en/guide/page/enjoy-eco.php",
        options: [{ days: 1, jpy: 820 }],
      },
      checkedAt: "2026-11-30",
      note: "주말·공휴일 엔조이 에코 카드는 620엔이에요. 교토 이동 교통비는 포함하지 않았어요.",
    },
    transitTip: "간사이 공항에서 난바까지 라피트 특급 + 교토 이동 시 JR/한큐 패스 조합이 가장 저렴합니다.",
    esimTip: "오사카·교토 전역은 소프트뱅크/KDDI 로컬망 eSIM이 지하철 구간에서도 안정적입니다.",
  },
  {
    slug: "fukuoka",
    name: "후쿠오카",
    countryName: "일본",
    flag: "🇯🇵",
    region: "japan",
    airport: "후쿠오카 공항",
    recommendCar: false,
    rentalFactor: { value: 1, note: null },
    transit: {
      airport: {
        label: "후쿠오카 공항 → 하카타 지하철",
        jpy: 260,
        url: "https://subway.city.fukuoka.lg.jp/fare/futuken/",
      },
      pass: {
        name: "후쿠오카 지하철 1일 승차권",
        url: "https://subway.city.fukuoka.lg.jp/eng/fare/one/",
        options: [{ days: 1, jpy: 640 }],
      },
      checkedAt: "2026-11-30",
      note: "유후인·다자이후 등 근교 이동은 포함하지 않았어요.",
    },
    transitTip: "공항에서 시내(하카타)까지 지하철 5분 거리입니다. 유후인·벳푸 근교만 버스투어나 1일 렌터카를 추천합니다.",
    esimTip: "짧은 2박 3일 일정은 통신사 로밍보다 1일 2GB eSIM이 절반 이하 가격입니다.",
  },
  {
    slug: "okinawa",
    name: "오키나와",
    countryName: "일본",
    flag: "🇯🇵",
    region: "japan",
    airport: "나하 공항",
    recommendCar: true,
    rentalFactor: { value: 1, note: null },
    transit: {
      airport: {
        label: "나하 공항 → 현청앞 유이레일",
        jpy: 290,
        url: "https://www.yui-rail.co.jp/en/routemap/nahakuko/?t=fare",
      },
      pass: {
        name: "유이레일 1일·2일 승차권",
        url: "https://www.yui-rail.co.jp/ticketinfo-ticket/ticketinfo/1day-pass/",
        options: [
          { days: 1, jpy: 1000 },
          { days: 2, jpy: 1800 },
        ],
      },
      checkedAt: "2026-11-30",
      note: "나하 시내(유이레일) 기준이에요. 츄라우미 등 중·북부 관광 버스비는 포함하지 않아 렌터카와 단순 비교가 어려워요.",
    },
    transitTip: "중·북부(츄라우미 등)는 전철이 없어 2인 이상이면 렌터카가 택시·버스투어보다 저렴합니다.",
    esimTip: "렌터카 내비게이션(구글맵) 상시 사용을 위해 일일 2GB 이상 또는 무제한 eSIM을 권장합니다.",
  },
  {
    slug: "sapporo",
    name: "삿포로",
    countryName: "일본",
    flag: "🇯🇵",
    region: "japan",
    airport: "신치토세 공항",
    recommendCar: true,
    rentalFactor: { value: 1, note: null },
    transit: {
      airport: {
        label: "신치토세 공항 → 삿포로 JR 쾌속 에어포트 (자유석)",
        jpy: 1230,
        url: "https://www.jrhokkaido.co.jp/global/english/ticket/regular/index.html",
      },
      pass: {
        name: "삿포로 지하철 1일 승차권 (평일)",
        url: "https://www.city.sapporo.jp/st/josyaken/card.html",
        options: [{ days: 1, jpy: 830 }],
      },
      checkedAt: "2026-11-30",
      note: "주말·공휴일은 도니치카킵푸 520엔이에요. 오타루·비에이 등 근교 이동은 포함하지 않았어요.",
    },
    transitTip: "비에이·후라노 등 외곽 이동 시 3인 이상은 렌터카가 유리하며, 겨울철엔 스노우타이어 포함 옵션을 확인하세요.",
    esimTip: "외곽 지역 이동이 많다면 커버리지가 넓은 도코모/KDDI 망 eSIM을 선택하는 것이 안전합니다.",
  },
];

export const DAYS_OPTIONS = [3, 4, 5, 7, 14];

// 계산기 입력 범위
export const TRIP_LIMITS = { minDays: 2, maxDays: 14, minPeople: 1, maxPeople: 6 };

// 요금표에 조건이 맞는 요금제가 없을 때만 쓰는 대체 단가(원, 1인 1일)
export const TELECOM_RATES = {
  roamingDailyPerPerson: 9900,
  esimDailyPerPerson: 2400,
};
