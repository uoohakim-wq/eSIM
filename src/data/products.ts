import type { RegionKey } from "@/data/japanData";

// ── 상품 포함 조건 (계산기 토글 → 상품 필터) ───────────────────────────────
export type IncludeOptionKey = "flight" | "hotel4" | "pickup";
export type IncludeOptions = Record<IncludeOptionKey, boolean>;

export const INCLUDE_OPTIONS: { key: IncludeOptionKey; label: string }[] = [
  { key: "flight", label: "항공 포함" },
  { key: "hotel4", label: "4성급 이상 숙소" },
  { key: "pickup", label: "공항 픽업" },
];

// ── 인하우스 상품 (2단계) ───────────────────────────────────────────────
// 1단계 핵심은 eSIM·렌터카 가격 비교. 트래픽이 안정된 뒤 true로 켜면
// 메인 상품 섹션·빠른 보기·포함 조건 필터·맞춤 견적 버튼·메뉴가 함께 노출됨.
// false인 동안 /products 이하 페이지는 "미리보기"로만 존재 (메뉴·사이트맵 미노출, 검색 noindex)
export const INHOUSE_ENABLED = false;

// ── 출발일·요금 규칙 (샘플) ───────────────────────────────────────────
// 1인 요금 = 기본가(비수기·평일 출발·2인 1실) + 해당하는 추가 요금
// 정적 데이터라 잔여석은 관리하지 않음 → 좌석·객실은 예약 문의 시 확정
export const DEPARTURE_WINDOW = { from: "2026-12-01", to: "2027-02-28" }; // 월 1회 갱신 시 함께 이동

export const PEAK_PERIODS = [{ from: "2026-12-19", to: "2027-01-03", label: "연말연시 성수기" }];

export const WEEKEND_DEPARTURE_DAYS = [5, 6]; // 금·토 출발 (0=일요일)

export interface PricingRule {
  weekendSurcharge: number; // 금·토 출발 1인 추가 요금
  peakSurcharge: number; // 성수기 출발 1인 추가 요금
}

// 샘플 데이터: 실제 판매 상품으로 교체 전까지
//  · 화면에 '샘플' 배지·안내 문구 노출
//  · 상세 페이지는 검색 노출 제외(noindex) + 사이트맵 제외
export const PRODUCTS_ARE_SAMPLE = true;

// 상품 페이지를 검색·사이트맵에 노출해도 되는지 (공개 + 실제 상품일 때만)
export const PRODUCT_PAGES_INDEXABLE = INHOUSE_ENABLED && !PRODUCTS_ARE_SAMPLE;

// 취소·환불 안내 — 상품별 규정이 확정되면 상품 데이터로 옮길 것
export const CANCELLATION_NOTICE = "취소·환불 규정은 예약 확정 전 상품별로 안내하며, 국외여행 표준약관을 따릅니다.";

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals: string;
  stay: string; // 숙박 (귀국일은 "-")
}

export interface InhouseProduct {
  id: string; // 상세 페이지 주소: /products/{id}
  region: RegionKey;
  citySlug: string;
  cityLabel: string;
  title: string;
  summary: string;
  nights: number;
  days: number;
  departure: string; // 출발 조건 (특정 날짜·잔여석은 정적 데이터로 관리하지 않음 → 문의 시 확정)
  tags: string[];
  includes: IncludeOptions; // 목록 필터용 요약 플래그
  highlights: string[];
  itinerary: ItineraryDay[];
  included: string[]; // 상세 포함 사항
  excluded: string[]; // 상세 불포함 사항
  marketPricePerPerson: number; // 타사·개별 예약 평균가 (성인 1인, 기본가와 같은 조건)
  pricePerPerson: number; // 인하우스 기본가 = 최저가 (성인 1인)
  childPricePerPerson: number | null; // 아동(만 2~11세) 기본가 1인, null = 문의
  depositPerPerson: number; // 예약 확정 시 1인 예약금 (안내용, 사이트에서 결제하지 않음)
  pricing: PricingRule;
}

const AIR_DEPARTURE = "매일 출발 · 항공 좌석 확인 후 확정";
const HOTEL_DEPARTURE = "원하는 날짜 체크인 · 객실 확인 후 확정";

export const INHOUSE_PRODUCTS: InhouseProduct[] = [
  {
    id: "tokyo-3n4d-air-hotel",
    region: "japan",
    citySlug: "tokyo",
    cityLabel: "일본 도쿄",
    title: "도쿄 시내 4성급 호텔 + 왕복 항공 3박 4일",
    summary: "역세권 4성급 호텔과 왕복 항공만 담은 노쇼핑 자유여행",
    nights: 3,
    days: 4,
    departure: AIR_DEPARTURE,
    tags: ["항공+호텔", "노쇼핑", "직계약 특가"],
    includes: { flight: true, hotel4: true, pickup: false },
    highlights: ["신주쿠·긴자 역세권 4성급 호텔", "인천↔나리타/하네다 왕복 항공", "자유일정 (노쇼핑·노옵션)"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 도쿄 도착 · 호텔 체크인",
        description: "나리타·하네다 공항 도착 후 스카이라이너 또는 리무진버스로 신주쿠·긴자 이동, 호텔 체크인.",
        meals: "기내식 · 자유식",
        stay: "신주쿠·긴자 4성급 호텔",
      },
      {
        day: 2,
        title: "도쿄 자유일정",
        description: "시부야·하라주쿠·오모테산도 추천 동선 안내 제공. 쇼핑·옵션 일정 없음.",
        meals: "자유식",
        stay: "신주쿠·긴자 4성급 호텔",
      },
      {
        day: 3,
        title: "도쿄 자유일정",
        description: "아사쿠사·우에노 또는 오다이바 추천. 도쿄 메트로 패스를 활용하면 이동비를 줄일 수 있어요.",
        meals: "자유식",
        stay: "신주쿠·긴자 4성급 호텔",
      },
      {
        day: 4,
        title: "체크아웃 → 인천 도착",
        description: "호텔 체크아웃 후 공항 이동, 인천국제공항 도착.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: ["인천↔나리타/하네다 왕복 항공권 (유류할증료·세금 포함)", "4성급 호텔 3박 (2인 1실 기준)", "추천 동선 안내 자료"],
    excluded: ["공항↔호텔 교통비", "현지 식사", "통신비 (eSIM·포켓 와이파이)", "여행자 보험", "1인 1실 추가 요금"],
    marketPricePerPerson: 820000,
    pricePerPerson: 640000,
    childPricePerPerson: 560000,
    depositPerPerson: 100000,
    pricing: { weekendSurcharge: 40000, peakSurcharge: 90000 },
  },
  {
    id: "tokyo-4n5d-hotel",
    region: "japan",
    citySlug: "tokyo",
    cityLabel: "일본 도쿄",
    title: "도쿄 4성급 호텔 단독 4박 5일",
    summary: "항공권을 따로 준비한 분을 위한 4성급 호텔 단독 상품",
    nights: 4,
    days: 5,
    departure: HOTEL_DEPARTURE,
    tags: ["호텔 단독", "직계약 특가"],
    includes: { flight: false, hotel4: true, pickup: false },
    highlights: ["항공권을 이미 구매한 분께 추천", "시부야·우에노 지역 선택 가능", "조식 포함 옵션"],
    itinerary: [
      {
        day: 1,
        title: "호텔 체크인 (15시 이후)",
        description: "개별 도착 후 선택한 지역(시부야 또는 우에노) 호텔 체크인.",
        meals: "자유식",
        stay: "시부야 또는 우에노 4성급 호텔",
      },
      {
        day: 2,
        title: "도쿄 자유일정",
        description: "호텔 위치 기준 추천 동선 안내 제공.",
        meals: "자유식 (조식 옵션 선택 가능)",
        stay: "시부야 또는 우에노 4성급 호텔",
      },
      {
        day: 3,
        title: "도쿄 자유일정",
        description: "근교(가마쿠라·요코하마) 당일 이동도 가능한 위치예요.",
        meals: "자유식 (조식 옵션 선택 가능)",
        stay: "시부야 또는 우에노 4성급 호텔",
      },
      {
        day: 4,
        title: "도쿄 자유일정",
        description: "마지막 날 쇼핑 동선을 미리 정해두면 체크아웃 날이 여유로워요.",
        meals: "자유식 (조식 옵션 선택 가능)",
        stay: "시부야 또는 우에노 4성급 호텔",
      },
      {
        day: 5,
        title: "호텔 체크아웃 (11시)",
        description: "체크아웃 후 짐 보관 서비스 이용 가능 여부는 호텔별로 안내드려요.",
        meals: "자유식",
        stay: "-",
      },
    ],
    included: ["4성급 호텔 4박 (2인 1실 기준)", "숙박 지역 선택 (시부야 또는 우에노)"],
    excluded: ["항공권", "조식 (옵션 추가 가능)", "공항↔호텔 교통비", "통신비 (eSIM·포켓 와이파이)", "여행자 보험"],
    marketPricePerPerson: 560000,
    pricePerPerson: 450000,
    childPricePerPerson: null,
    depositPerPerson: 50000,
    pricing: { weekendSurcharge: 30000, peakSurcharge: 60000 },
  },
  {
    id: "osaka-3n4d-air-hotel-pickup",
    region: "japan",
    citySlug: "osaka",
    cityLabel: "일본 오사카",
    title: "오사카·교토 항공 + 호텔 + 간사이 공항 픽업 3박 4일",
    summary: "공항 전용 차량 왕복과 교토 1일 동선까지 챙긴 간사이 자유여행",
    nights: 3,
    days: 4,
    departure: AIR_DEPARTURE,
    tags: ["항공+호텔", "공항 픽업", "노쇼핑"],
    includes: { flight: true, hotel4: true, pickup: true },
    highlights: ["난바 역세권 4성급 호텔", "간사이 공항 ↔ 호텔 전용 차량 픽업", "교토 1일 자유이동 동선 안내"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 간사이 도착 · 전용 차량 픽업",
        description: "간사이 공항에서 전용 차량으로 난바 호텔까지 이동 후 체크인.",
        meals: "기내식 · 자유식",
        stay: "난바 4성급 호텔",
      },
      {
        day: 2,
        title: "오사카 자유일정",
        description: "오사카성·도톤보리·신세카이 추천 동선 안내 제공.",
        meals: "자유식",
        stay: "난바 4성급 호텔",
      },
      {
        day: 3,
        title: "교토 1일 자유이동",
        description: "기요미즈데라·기온·후시미이나리 동선 안내 제공. 교토 왕복 교통비는 별도예요.",
        meals: "자유식",
        stay: "난바 4성급 호텔",
      },
      {
        day: 4,
        title: "전용 차량 공항 이동 → 인천 도착",
        description: "호텔 체크아웃 후 전용 차량으로 간사이 공항 이동.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: [
      "인천↔간사이 왕복 항공권 (유류할증료·세금 포함)",
      "4성급 호텔 3박 (2인 1실 기준)",
      "간사이 공항↔호텔 전용 차량 왕복",
      "교토 1일 동선 안내 자료",
    ],
    excluded: ["교토 왕복 교통비", "현지 식사", "통신비 (eSIM·포켓 와이파이)", "여행자 보험", "1인 1실 추가 요금"],
    marketPricePerPerson: 760000,
    pricePerPerson: 590000,
    childPricePerPerson: 520000,
    depositPerPerson: 100000,
    pricing: { weekendSurcharge: 40000, peakSurcharge: 80000 },
  },
  {
    id: "fukuoka-2n3d-air-hotel",
    region: "japan",
    citySlug: "fukuoka",
    cityLabel: "일본 후쿠오카",
    title: "후쿠오카 하카타 항공 + 호텔 2박 3일",
    summary: "공항에서 하카타역까지 지하철로 바로 가는 짧은 주말 일정",
    nights: 2,
    days: 3,
    departure: AIR_DEPARTURE,
    tags: ["항공+호텔", "주말 특가"],
    includes: { flight: true, hotel4: false, pickup: false },
    highlights: ["하카타역 도보권 비즈니스 호텔", "인천↔후쿠오카 왕복 항공", "짧은 주말 일정 최적화"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 후쿠오카 도착 · 호텔 체크인",
        description: "후쿠오카 공항에서 지하철로 하카타역 이동 후 호텔 체크인.",
        meals: "기내식 · 자유식",
        stay: "하카타역 도보권 비즈니스 호텔",
      },
      {
        day: 2,
        title: "후쿠오카 자유일정",
        description: "다자이후·텐진·나카스 포장마차 추천 동선 안내 제공.",
        meals: "자유식",
        stay: "하카타역 도보권 비즈니스 호텔",
      },
      {
        day: 3,
        title: "체크아웃 → 인천 도착",
        description: "호텔 체크아웃 후 지하철로 공항 이동.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: ["인천↔후쿠오카 왕복 항공권 (유류할증료·세금 포함)", "비즈니스 호텔 2박 (2인 1실 기준)"],
    excluded: ["공항↔호텔 교통비", "현지 식사", "통신비 (eSIM·포켓 와이파이)", "여행자 보험", "1인 1실 추가 요금"],
    marketPricePerPerson: 520000,
    pricePerPerson: 410000,
    childPricePerPerson: 360000,
    depositPerPerson: 100000,
    pricing: { weekendSurcharge: 30000, peakSurcharge: 70000 },
  },
  {
    id: "fukuoka-3n4d-yufuin",
    region: "japan",
    citySlug: "fukuoka",
    cityLabel: "일본 후쿠오카",
    title: "후쿠오카 + 유후인 료칸 항공 포함 3박 4일",
    summary: "하카타 호텔 2박과 유후인 온천 료칸 1박을 묶은 일정",
    nights: 3,
    days: 4,
    departure: AIR_DEPARTURE,
    tags: ["항공+숙소", "료칸 1박", "노쇼핑"],
    includes: { flight: true, hotel4: true, pickup: true },
    highlights: ["유후인 온천 료칸 1박 + 하카타 호텔 2박", "후쿠오카 공항 픽업", "유후인 왕복 버스 포함"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 후쿠오카 도착 · 공항 픽업",
        description: "후쿠오카 공항에서 전용 차량으로 하카타 호텔 이동 후 체크인.",
        meals: "기내식 · 자유식",
        stay: "하카타 4성급 호텔",
      },
      {
        day: 2,
        title: "유후인 이동 · 료칸 체크인",
        description: "하카타 버스터미널에서 유후인행 버스 탑승. 긴린코 호수·유노츠보 거리 산책 후 료칸 체크인.",
        meals: "자유식 · 료칸 석식",
        stay: "유후인 온천 료칸",
      },
      {
        day: 3,
        title: "유후인 → 하카타 복귀",
        description: "료칸 조식 후 버스로 하카타 복귀, 오후 자유일정.",
        meals: "료칸 조식 · 자유식",
        stay: "하카타 4성급 호텔",
      },
      {
        day: 4,
        title: "체크아웃 → 인천 도착",
        description: "호텔 체크아웃 후 공항 이동, 인천국제공항 도착.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: [
      "인천↔후쿠오카 왕복 항공권 (유류할증료·세금 포함)",
      "하카타 4성급 호텔 2박 + 유후인 료칸 1박 (2인 1실 기준)",
      "료칸 석식·조식 각 1회",
      "후쿠오카 공항→호텔 픽업",
      "하카타↔유후인 왕복 버스",
    ],
    excluded: ["호텔→공항 교통비", "료칸 외 현지 식사", "통신비 (eSIM·포켓 와이파이)", "여행자 보험", "입욕세 (현지 지불)"],
    marketPricePerPerson: 980000,
    pricePerPerson: 790000,
    childPricePerPerson: 690000,
    depositPerPerson: 150000,
    pricing: { weekendSurcharge: 50000, peakSurcharge: 100000 },
  },
  {
    id: "okinawa-3n4d-air-hotel-car",
    region: "japan",
    citySlug: "okinawa",
    cityLabel: "일본 오키나와",
    title: "오키나와 리조트 + 항공 + 렌터카 3박 4일",
    summary: "해변 리조트와 면책 보험 포함 렌터카로 북부까지 도는 드라이브 여행",
    nights: 3,
    days: 4,
    departure: AIR_DEPARTURE,
    tags: ["항공+호텔", "렌터카 포함", "직계약 특가"],
    includes: { flight: true, hotel4: true, pickup: false },
    highlights: ["온나손 해변 4성급 리조트", "나하 공항 렌터카 3일 (면책 보험 포함)", "츄라우미 수족관 동선 안내"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 나하 도착 · 렌터카 인수",
        description: "나하 공항 렌터카 영업소에서 차량 인수 후 온나손 리조트로 이동.",
        meals: "기내식 · 자유식",
        stay: "온나손 4성급 리조트",
      },
      {
        day: 2,
        title: "북부 드라이브",
        description: "츄라우미 수족관·비세 후쿠기 가로수길·고우리 대교 드라이브 동선 안내 제공.",
        meals: "자유식",
        stay: "온나손 4성급 리조트",
      },
      {
        day: 3,
        title: "중부 자유일정",
        description: "리조트 해변 휴식 또는 아메리칸 빌리지·만좌모 추천.",
        meals: "자유식",
        stay: "온나손 4성급 리조트",
      },
      {
        day: 4,
        title: "렌터카 반납 → 인천 도착",
        description: "주유 후 나하 공항 영업소에 차량 반납, 출국.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: [
      "인천↔나하 왕복 항공권 (유류할증료·세금 포함)",
      "온나손 4성급 리조트 3박 (2인 1실 기준)",
      "렌터카 3일 (면책 보험 포함)",
      "북부 드라이브 동선 안내 자료",
    ],
    excluded: ["주유비·주차비·고속도로 통행료", "현지 식사", "통신비 (eSIM·포켓 와이파이)", "국제운전면허증 발급비", "여행자 보험"],
    marketPricePerPerson: 890000,
    pricePerPerson: 720000,
    childPricePerPerson: 610000,
    depositPerPerson: 100000,
    pricing: { weekendSurcharge: 40000, peakSurcharge: 90000 },
  },
  {
    id: "sapporo-3n4d-winter",
    region: "japan",
    citySlug: "sapporo",
    cityLabel: "일본 삿포로",
    title: "삿포로 겨울 항공 + 호텔 + 공항 픽업 3박 4일",
    summary: "눈길 이동 부담을 줄인 공항 픽업 포함 겨울 시즌 상품",
    nights: 3,
    days: 4,
    departure: "12~2월 매일 출발 · 항공 좌석 확인 후 확정",
    tags: ["항공+호텔", "공항 픽업", "겨울 시즌"],
    includes: { flight: true, hotel4: true, pickup: true },
    highlights: ["스스키노 4성급 호텔", "신치토세 공항 ↔ 호텔 픽업", "비에이·후라노 투어 연계 안내"],
    itinerary: [
      {
        day: 1,
        title: "인천 출발 → 신치토세 도착 · 공항 픽업",
        description: "신치토세 공항에서 전용 차량으로 스스키노 호텔 이동 후 체크인.",
        meals: "기내식 · 자유식",
        stay: "스스키노 4성급 호텔",
      },
      {
        day: 2,
        title: "오타루 자유일정",
        description: "JR로 오타루 이동, 운하·오르골당 산책 동선 안내 제공.",
        meals: "자유식",
        stay: "스스키노 4성급 호텔",
      },
      {
        day: 3,
        title: "비에이·후라노 투어 (선택)",
        description: "현지 버스 투어 연계 안내. 미신청 시 삿포로 시내 자유일정.",
        meals: "자유식",
        stay: "스스키노 4성급 호텔",
      },
      {
        day: 4,
        title: "공항 픽업 → 인천 도착",
        description: "호텔 체크아웃 후 전용 차량으로 신치토세 공항 이동.",
        meals: "자유식 · 기내식",
        stay: "-",
      },
    ],
    included: [
      "인천↔신치토세 왕복 항공권 (유류할증료·세금 포함)",
      "스스키노 4성급 호텔 3박 (2인 1실 기준)",
      "신치토세 공항↔호텔 전용 차량 왕복",
    ],
    excluded: ["비에이·후라노 투어비 (선택)", "오타루 왕복 교통비", "현지 식사", "통신비 (eSIM·포켓 와이파이)", "여행자 보험"],
    marketPricePerPerson: 950000,
    pricePerPerson: 760000,
    childPricePerPerson: 650000,
    depositPerPerson: 100000,
    pricing: { weekendSurcharge: 40000, peakSurcharge: 120000 },
  },
  {
    id: "osaka-2n3d-hotel",
    region: "japan",
    citySlug: "osaka",
    cityLabel: "일본 오사카",
    title: "오사카 우메다 호텔 단독 2박 3일",
    summary: "우메다역 도보권 비즈니스 호텔만 필요한 분을 위한 단독 상품",
    nights: 2,
    days: 3,
    departure: HOTEL_DEPARTURE,
    tags: ["호텔 단독", "주말 특가"],
    includes: { flight: false, hotel4: false, pickup: false },
    highlights: ["우메다역 도보 5분 비즈니스 호텔", "항공권 별도 구매 고객용", "체크인 15시 · 체크아웃 11시"],
    itinerary: [
      {
        day: 1,
        title: "호텔 체크인 (15시 이후)",
        description: "개별 도착 후 우메다 호텔 체크인.",
        meals: "자유식",
        stay: "우메다 비즈니스 호텔",
      },
      {
        day: 2,
        title: "오사카 자유일정",
        description: "우메다 스카이빌딩·나카자키초·난바 추천 동선 안내 제공.",
        meals: "자유식",
        stay: "우메다 비즈니스 호텔",
      },
      {
        day: 3,
        title: "호텔 체크아웃 (11시)",
        description: "체크아웃 후 짐 보관 가능 여부는 예약 시 안내드려요.",
        meals: "자유식",
        stay: "-",
      },
    ],
    included: ["비즈니스 호텔 2박 (2인 1실 기준)"],
    excluded: ["항공권", "조식", "공항↔호텔 교통비", "통신비 (eSIM·포켓 와이파이)", "여행자 보험"],
    marketPricePerPerson: 280000,
    pricePerPerson: 230000,
    childPricePerPerson: null,
    depositPerPerson: 50000,
    pricing: { weekendSurcharge: 20000, peakSurcharge: 40000 },
  },
];

export const getProductById = (id: string) => INHOUSE_PRODUCTS.find((p) => p.id === id);
