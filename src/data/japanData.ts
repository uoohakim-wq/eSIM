export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://your-domain.com";
export const LAST_UPDATED = "2026-11-30"; // 데이터 갱신 시에만 수동 변경

export interface CityData {
  slug: string;
  name: string;
  airport: string;
  recommendCar: boolean; // 오키나와·삿포로는 렌터카 우선 추천
  transitDailyPerPerson: number; // 대중교통·공항이동 1일 평균(원)
  rentalCarDailyTotal: number;   // 렌터카 1일 평균(차량+보험+유류, 원)
  transitTip: string;
  esimTip: string;
}

export const AFFILIATE_LINKS = {
  esimGlobal: "https://example.com/your-airalo-or-saily-link",
  esimKorea: "https://example.com/your-coupang-maaltalk-link",
  pocketWifi: "https://example.com/your-klook-wifi-link",
  rentalCar: "https://example.com/your-discovercars-link",
  transitPass: "https://example.com/your-klook-transit-link",
};

export const CITIES: CityData[] = [
  {
    slug: "tokyo",
    name: "도쿄",
    airport: "나리타·하네다 공항",
    recommendCar: false,
    transitDailyPerPerson: 18000,
    rentalCarDailyTotal: 95000,
    transitTip: "도심 주차비가 비싸 렌터카보다 스카이라이너+메트로 패스가 압도적으로 유리합니다.",
    esimTip: "나리타 공항 도착 전 한국에서 QR 등록 후 현지 착륙 시 데이터 로밍만 켜면 즉시 개통됩니다.",
  },
  {
    slug: "osaka",
    name: "오사카",
    airport: "간사이 공항",
    recommendCar: false,
    transitDailyPerPerson: 16000,
    rentalCarDailyTotal: 85000,
    transitTip: "간사이 공항에서 난바까지 라피트 특급 + 교토 이동 시 JR/한큐 패스 조합이 가장 저렴합니다.",
    esimTip: "오사카·교토 전역은 소프트뱅크/KDDI 로컬망 eSIM이 지하철 구간에서도 안정적입니다.",
  },
  {
    slug: "fukuoka",
    name: "후쿠오카",
    airport: "후쿠오카 공항",
    recommendCar: false,
    transitDailyPerPerson: 14000,
    rentalCarDailyTotal: 75000,
    transitTip: "공항에서 시내(하카타)까지 지하철 5분 거리입니다. 유후인·벳푸 근교만 버스투어나 1일 렌터카를 추천합니다.",
    esimTip: "짧은 2박 3일 일정은 통신사 로밍보다 1일 2GB eSIM이 절반 이하 가격입니다.",
  },
  {
    slug: "okinawa",
    name: "오키나와",
    airport: "나하 공항",
    recommendCar: true,
    transitDailyPerPerson: 38000,
    rentalCarDailyTotal: 64000,
    transitTip: "중·북부(츄라우미 등)는 전철이 없어 2인 이상이면 렌터카가 택시·버스투어보다 저렴합니다.",
    esimTip: "렌터카 내비게이션(구글맵) 상시 사용을 위해 일일 2GB 이상 또는 무제한 eSIM을 권장합니다.",
  },
  {
    slug: "sapporo",
    name: "삿포로",
    airport: "신치토세 공항",
    recommendCar: true,
    transitDailyPerPerson: 28000,
    rentalCarDailyTotal: 78000,
    transitTip: "비에이·후라노 등 외곽 이동 시 3인 이상은 렌터카가 유리하며, 겨울철엔 스노우타이어 포함 옵션을 확인하세요.",
    esimTip: "외곽 지역 이동이 많다면 커버리지가 넓은 도코모/KDDI 망 eSIM을 선택하는 것이 안전합니다.",
  },
];

export const DAYS_OPTIONS = [3, 4, 5, 7, 14];

// 1일당 통신비 기준 단가(원) - 월 1회 JSON만 갱신
export const TELECOM_RATES = {
  roamingDailyPerPerson: 9900, // 통신사 3사 평균 로밍(1인 1일)
  esimDailyPerPerson: 2400,    // 주요 eSIM 평균(1인 1일 2GB 기준)
  pocketWifiDailyTotal: 6500,  // 포켓 와이파이 1대(1일 무제한 기준)
};
