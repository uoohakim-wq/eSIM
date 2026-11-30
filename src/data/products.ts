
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

// 상품 지역 (계산기 도시와 별개: 일본 외 지역 상품도 포함)
export type ProductRegion = "japan" | "southeast-asia" | "europe" | "americas" | "domestic";

export const PRODUCT_REGIONS: { key: ProductRegion; label: string }[] = [
  { key: "japan", label: "일본" },
  { key: "southeast-asia", label: "동남아" },
  { key: "europe", label: "유럽" },
  { key: "americas", label: "미주·하와이" },
  { key: "domestic", label: "국내" },
];

export interface InhouseProduct {
  id: string; // 상세 페이지 주소: /products/{id}
  region: ProductRegion;
  citySlug: string | null; // 계산기 도시와 연결되는 상품만 (예: tokyo)
  cityLabel: string;
  title: string;
  summary: string;
  description: string;
  images: string[]; // 첫 장 = 대표 이미지 (원본 travel-site, Unsplash)
  nights: number;
  days: number;
  departure: string; // 출발 조건 (특정 날짜·잔여석은 정적 데이터로 관리하지 않음 → 문의 시 확정)
  tags: string[];
  includes: IncludeOptions; // 목록 필터용 요약 플래그
  highlights: string[];
  itinerary: ItineraryDay[];
  included: string[]; // 상세 포함 사항
  excluded: string[]; // 상세 불포함 사항
  marketPricePerPerson: number | null; // 타사 비교가 (근거 있을 때만, 없으면 null → 화면에 시중가 비교 미노출)
  pricePerPerson: number; // 인하우스 기본가 = 최저가 (성인 1인)
  childPricePerPerson: number | null; // 아동(만 2~11세) 기본가 1인, null = 문의
  depositPerPerson: number; // 예약 확정 시 1인 예약금 (안내용, 사이트에서 결제하지 않음)
  pricing: PricingRule;
}

// travel-site 저장소의 더미 상품 7개를 옮겨 온 샘플 (평점·후기 수는 근거 없는 값이라 제외)
// 출발일별 가격 차이는 성수기 추가 요금으로 반영
export const INHOUSE_PRODUCTS: InhouseProduct[] = [
  {
    "id": "paris-london-6n8d",
    "region": "europe",
    "citySlug": null,
    "cityLabel": "프랑스 파리 · 영국 런던",
    "title": "파리 + 런던 핵심 일주",
    "summary": "에펠탑 야경부터 버킹엄 궁전까지, 유럽 감성 완벽 코스",
    "description": "파리와 런던, 유럽을 대표하는 두 도시를 한 번에 경험할 수 있는 핵심 일주 코스입니다.",
    "images": [
      "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80",
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80",
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80",
      "https://images.unsplash.com/photo-1543832923-44667a44c804?w=600&q=80"
    ],
    "nights": 6,
    "days": 8,
    "departure": "단체 출발 (최대 20명) · 출발일 문의 시 확정",
    "tags": [
      "단체 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": true,
      "pickup": false
    },
    "highlights": [
      "에펠탑 야간 조명 관람 및 세느강 유람선 탑승",
      "루브르 박물관 가이드 동반 관람",
      "베르사유 궁전 & 정원 입장",
      "유로스타로 파리-런던 이동",
      "대영박물관 & 테이트 모던 관람",
      "버킹엄 궁전 근위병 교대식 관람"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 출발 → 파리 도착",
        "description": "인천국제공항 출발, 파리 샤를 드골 도착.",
        "meals": "기내식",
        "stay": "파리 4성급"
      },
      {
        "day": 2,
        "title": "파리 핵심 관광",
        "description": "루브르, 에펠탑 야경, 세느강 유람선.",
        "meals": "조식",
        "stay": "파리 4성급"
      },
      {
        "day": 3,
        "title": "베르사유 & 몽마르트",
        "description": "베르사유 궁전, 몽마르트 언덕.",
        "meals": "조식",
        "stay": "파리 4성급"
      },
      {
        "day": 4,
        "title": "파리 자유 → 런던 이동",
        "description": "자유 시간 후 유로스타로 런던 이동.",
        "meals": "조식",
        "stay": "런던 4성급"
      },
      {
        "day": 5,
        "title": "런던 핵심 관광",
        "description": "버킹엄 궁전, 웨스트민스터, 대영박물관.",
        "meals": "조식",
        "stay": "런던 4성급"
      },
      {
        "day": 6,
        "title": "타워 & 테이트",
        "description": "타워브리지, 테이트 모던.",
        "meals": "조식",
        "stay": "런던 4성급"
      },
      {
        "day": 7,
        "title": "런던 자유 → 귀국",
        "description": "자유 쇼핑 후 히드로 출발.",
        "meals": "조식",
        "stay": "기내 숙박"
      },
      {
        "day": 8,
        "title": "인천 도착",
        "description": "인천국제공항 도착.",
        "meals": "기내식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권",
      "4성급 호텔 6박 (조식)",
      "유로스타 1등석",
      "전담 가이드",
      "여행자 보험"
    ],
    "excluded": [
      "개인 경비",
      "중식·석식",
      "선택 관광",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 2690000,
    "childPricePerPerson": 2150000,
    "depositPerPerson": 500000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 300000
    }
  },
  {
    "id": "bali-free-4n6d",
    "region": "southeast-asia",
    "citySlug": null,
    "cityLabel": "인도네시아 발리",
    "title": "발리 자유 여행 패키지",
    "summary": "신들의 섬 발리에서 즐기는 완벽한 힐링 여행",
    "description": "신들의 섬 발리에서 나만의 자유 여행을 즐겨보세요.",
    "images": [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80",
      "https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=600&q=80",
      "https://images.unsplash.com/photo-1573790387438-4da905039392?w=600&q=80",
      "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=600&q=80"
    ],
    "nights": 4,
    "days": 6,
    "departure": "개별 출발 · 항공 좌석 확인 후 확정",
    "tags": [
      "개별 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": true,
      "pickup": true
    },
    "highlights": [
      "우붓 계단식 논밭",
      "탄아롯 사원 석양",
      "케착 댄스 공연",
      "발리 스파 2회"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 출발 → 발리 도착",
        "description": "응우라이 공항 도착, 리조트 체크인.",
        "meals": "기내식",
        "stay": "스미냑 5성급"
      },
      {
        "day": 2,
        "title": "우붓 투어",
        "description": "원숭이 숲, 떼갈랄랑, 케착 댄스.",
        "meals": "조식",
        "stay": "스미냑 5성급"
      },
      {
        "day": 3,
        "title": "탄아롯 & 스미냑",
        "description": "탄아롯 사원, 스미냑 해변.",
        "meals": "조식",
        "stay": "스미냑 5성급"
      },
      {
        "day": 4,
        "title": "자유 & 스파",
        "description": "자유 시간 후 발리 전통 스파.",
        "meals": "조식",
        "stay": "스미냑 5성급"
      },
      {
        "day": 5,
        "title": "자유 시간 → 귀국",
        "description": "자유 쇼핑 후 공항 이동.",
        "meals": "조식",
        "stay": "기내 숙박"
      },
      {
        "day": 6,
        "title": "인천 도착",
        "description": "인천국제공항 도착.",
        "meals": "기내식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권",
      "5성급 리조트 4박 (조식)",
      "전용 차량 3일",
      "스파 2회",
      "여행자 보험"
    ],
    "excluded": [
      "중식·석식",
      "선택 관광",
      "비자 (약 35USD)",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 1390000,
    "childPricePerPerson": 1100000,
    "depositPerPerson": 300000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 100000
    }
  },
  {
    "id": "tokyo-city-3n4d",
    "region": "japan",
    "citySlug": "tokyo",
    "cityLabel": "일본 도쿄",
    "title": "도쿄 도시 완전 정복",
    "summary": "전통과 현대가 공존하는 도쿄의 모든 것",
    "description": "아사쿠사의 전통부터 시부야의 현대까지, 도쿄의 다채로운 매력.",
    "images": [
      "https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=1200&q=80",
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80",
      "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?w=600&q=80",
      "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?w=600&q=80"
    ],
    "nights": 3,
    "days": 4,
    "departure": "단체 출발 (최대 15명) · 출발일 문의 시 확정",
    "tags": [
      "단체 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": false,
      "pickup": false
    },
    "highlights": [
      "아사쿠사 센소지",
      "시부야 스크램블",
      "신주쿠 전망대",
      "쓰키지 아침 초밥"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 출발 → 도쿄",
        "description": "나리타 도착, 신주쿠 자유 탐방.",
        "meals": "기내식",
        "stay": "신주쿠 3성급"
      },
      {
        "day": 2,
        "title": "아사쿠사 & 우에노",
        "description": "센소지, 우에노 공원, 아키하바라.",
        "meals": "조식",
        "stay": "신주쿠 3성급"
      },
      {
        "day": 3,
        "title": "시부야 & 하라주쿠",
        "description": "스크램블, 타케시타 거리, 도쿄도청 야경.",
        "meals": "조식",
        "stay": "신주쿠 3성급"
      },
      {
        "day": 4,
        "title": "긴자 쇼핑 → 귀국",
        "description": "자유 쇼핑 후 나리타 귀국.",
        "meals": "조식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권",
      "3성급 호텔 3박 (조식)",
      "공항 리무진",
      "IC 카드 충전금 3,000엔",
      "여행자 보험"
    ],
    "excluded": [
      "중식·석식",
      "선택 관광",
      "JR 패스",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 890000,
    "childPricePerPerson": 710000,
    "depositPerPerson": 200000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 60000
    }
  },
  {
    "id": "maldives-honeymoon-5n7d",
    "region": "southeast-asia",
    "citySlug": null,
    "cityLabel": "몰디브",
    "title": "몰디브 허니문 스페셜",
    "summary": "인도양의 보석, 오버워터 빌라에서의 완벽한 허니문",
    "description": "세상에서 가장 아름다운 신혼여행지, 몰디브.",
    "images": [
      "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80",
      "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=600&q=80",
      "https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=600&q=80",
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=600&q=80"
    ],
    "nights": 5,
    "days": 7,
    "departure": "개별 출발 · 항공 좌석 확인 후 확정",
    "tags": [
      "개별 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": true,
      "pickup": true
    },
    "highlights": [
      "오버워터 빌라",
      "프라이빗 캔들라이트 디너",
      "커플 스파",
      "돌고래 크루즈"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 → 말레 → 리조트",
        "description": "스피드보트로 리조트 이동.",
        "meals": "기내식/석식",
        "stay": "오버워터 빌라"
      },
      {
        "day": 2,
        "title": "리조트 자유 & 캔들라이트 디너",
        "description": "스노클링 후 비치 디너.",
        "meals": "조식/석식",
        "stay": "오버워터 빌라"
      },
      {
        "day": 3,
        "title": "돌고래 크루즈 & 스파",
        "description": "돌고래 투어, 커플 스파.",
        "meals": "조식/석식",
        "stay": "오버워터 빌라"
      },
      {
        "day": 4,
        "title": "액티비티 & 선셋 크루즈",
        "description": "카약, 패들보딩, 선셋 크루즈.",
        "meals": "조식/석식",
        "stay": "오버워터 빌라"
      },
      {
        "day": 5,
        "title": "자유 시간",
        "description": "수영장, 해변 자유 시간.",
        "meals": "조식/석식",
        "stay": "오버워터 빌라"
      },
      {
        "day": 6,
        "title": "리조트 출발 → 말레",
        "description": "체크아웃 후 귀국편 탑승.",
        "meals": "조식",
        "stay": "기내 숙박"
      },
      {
        "day": 7,
        "title": "인천 도착",
        "description": "인천국제공항 도착.",
        "meals": "기내식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권 + 스피드보트",
      "오버워터 빌라 5박 (조+석식)",
      "커플 스파",
      "돌고래 투어",
      "여행자 보험"
    ],
    "excluded": [
      "중식",
      "추가 액티비티",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 3890000,
    "childPricePerPerson": 3100000,
    "depositPerPerson": 800000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 200000
    }
  },
  {
    "id": "swiss-alps-7n9d",
    "region": "europe",
    "citySlug": null,
    "cityLabel": "스위스 알프스",
    "title": "스위스 알프스 트레킹",
    "summary": "융프라우요흐부터 마테호른까지, 알프스의 절경 속으로",
    "description": "유럽의 지붕, 스위스 알프스에서 잊지 못할 트레킹 여행.",
    "images": [
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&q=80",
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&q=80",
      "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
      "https://images.unsplash.com/photo-1508193638397-1c4234db14d8?w=600&q=80"
    ],
    "nights": 7,
    "days": 9,
    "departure": "단체 출발 (최대 12명) · 출발일 문의 시 확정",
    "tags": [
      "단체 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": true,
      "pickup": false
    },
    "highlights": [
      "융프라우요흐 열차",
      "마테호른 트레킹",
      "그린델발트 클리프 워크",
      "루체른 카펠교"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 → 취리히",
        "description": "취리히 도착, 구시가지 산책.",
        "meals": "기내식",
        "stay": "취리히 4성급"
      },
      {
        "day": 2,
        "title": "루체른",
        "description": "카펠교, 호수 크루즈.",
        "meals": "조식",
        "stay": "인터라켄 4성급"
      },
      {
        "day": 3,
        "title": "융프라우요흐",
        "description": "COG 열차로 유럽 최고 기차역.",
        "meals": "조식",
        "stay": "인터라켄 4성급"
      },
      {
        "day": 4,
        "title": "그린델발트 하이킹",
        "description": "퍼스트 클리프 워크, 바흐알프제.",
        "meals": "조식",
        "stay": "인터라켄 4성급"
      },
      {
        "day": 5,
        "title": "체르마트 이동",
        "description": "마테호른 박물관, 마을 탐방.",
        "meals": "조식",
        "stay": "체르마트 4성급"
      },
      {
        "day": 6,
        "title": "마테호른 트레킹",
        "description": "고르너그라트 열차, 리펠제 트레킹.",
        "meals": "조식",
        "stay": "체르마트 4성급"
      },
      {
        "day": 7,
        "title": "제네바 이동",
        "description": "레만 호수, 구시가지 관람.",
        "meals": "조식",
        "stay": "제네바 4성급"
      },
      {
        "day": 8,
        "title": "귀국 출발",
        "description": "초콜릿 공장 후 제네바 공항 출발.",
        "meals": "조식",
        "stay": "기내 숙박"
      },
      {
        "day": 9,
        "title": "인천 도착",
        "description": "인천국제공항 도착.",
        "meals": "기내식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권",
      "4성급 호텔 7박 (조식)",
      "스위스 트래블 패스",
      "융프라우 티켓",
      "전담 가이드",
      "여행자 보험"
    ],
    "excluded": [
      "중식·석식",
      "선택 관광",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 4590000,
    "childPricePerPerson": 3670000,
    "depositPerPerson": 1000000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 300000
    }
  },
  {
    "id": "hawaii-oahu-maui-6n8d",
    "region": "americas",
    "citySlug": null,
    "cityLabel": "미국 하와이",
    "title": "하와이 오아후 + 마우이",
    "summary": "태평양의 낙원, 두 섬을 한 번에 즐기는 프리미엄 여행",
    "description": "하와이 최고의 두 섬, 오아후와 마우이를 한 번에 경험하는 프리미엄 패키지.",
    "images": [
      "https://images.unsplash.com/photo-1598135753163-6167c1a1ad65?w=1200&q=80",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
      "https://images.unsplash.com/photo-1542259009477-d625272157b7?w=600&q=80",
      "https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&q=80"
    ],
    "nights": 6,
    "days": 8,
    "departure": "개별 출발 · 항공 좌석 확인 후 확정",
    "tags": [
      "개별 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": true,
      "pickup": false
    },
    "highlights": [
      "와이키키 서핑 레슨",
      "할레아칼라 일출",
      "로드 투 하나",
      "다이아몬드 헤드 트레킹"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 → 호놀룰루",
        "description": "와이키키 체크인, 해변 자유.",
        "meals": "기내식",
        "stay": "와이키키 4성급"
      },
      {
        "day": 2,
        "title": "다이아몬드 헤드 & 진주만",
        "description": "트레킹, 역사 투어.",
        "meals": "자유",
        "stay": "와이키키 4성급"
      },
      {
        "day": 3,
        "title": "서핑 레슨 & 노스쇼어",
        "description": "서핑 후 할레이와 탐방.",
        "meals": "자유",
        "stay": "와이키키 4성급"
      },
      {
        "day": 4,
        "title": "마우이 이동",
        "description": "렌터카 픽업, 라하이나 탐방.",
        "meals": "자유",
        "stay": "카아나팔리 4성급"
      },
      {
        "day": 5,
        "title": "할레아칼라 일출",
        "description": "화산 일출 후 와이너리.",
        "meals": "자유",
        "stay": "카아나팔리 4성급"
      },
      {
        "day": 6,
        "title": "로드 투 하나",
        "description": "블랙 샌드 비치, 열대우림, 폭포.",
        "meals": "자유",
        "stay": "카아나팔리 4성급"
      },
      {
        "day": 7,
        "title": "자유 & 귀국",
        "description": "렌터카 반납 후 귀국편.",
        "meals": "자유",
        "stay": "기내 숙박"
      },
      {
        "day": 8,
        "title": "인천 도착",
        "description": "인천국제공항 도착.",
        "meals": "기내식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권 + 섬간 항공",
      "4성급 호텔 6박",
      "렌터카 (마우이 3일)",
      "서핑 레슨",
      "여행자 보험"
    ],
    "excluded": [
      "식사 (전 일정 자유)",
      "선택 투어",
      "주유비",
      "팁"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 3290000,
    "childPricePerPerson": 2630000,
    "depositPerPerson": 700000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 200000
    }
  },
  {
    "id": "jeju-healing-3n4d",
    "region": "domestic",
    "citySlug": null,
    "cityLabel": "국내 제주",
    "title": "제주 힐링 감귤 투어",
    "summary": "한라산과 올레길, 제주의 자연을 만끽하는 힐링 여행",
    "description": "제주의 청정 자연과 감귤 농장, 한라산 트레킹을 한 번에 즐길 수 있는 힐링 패키지입니다.",
    "images": [
      "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?w=1200&q=80"
    ],
    "nights": 3,
    "days": 4,
    "departure": "단체 출발 (최대 20명) · 출발일 문의 시 확정",
    "tags": [
      "단체 여행"
    ],
    "includes": {
      "flight": true,
      "hotel4": false,
      "pickup": true
    },
    "highlights": [
      "한라산 영실 코스 트레킹",
      "감귤 농장 체험 및 수확",
      "성산일출봉 일출 감상",
      "제주 흑돼지 바베큐 디너"
    ],
    "itinerary": [
      {
        "day": 1,
        "title": "인천 출발 → 제주 도착",
        "description": "제주공항 도착 후 동문시장 탐방",
        "meals": "기내식",
        "stay": "제주 3성급"
      },
      {
        "day": 2,
        "title": "한라산 & 감귤 농장",
        "description": "영실 코스 트레킹, 감귤 농장 체험",
        "meals": "조식",
        "stay": "제주 3성급"
      },
      {
        "day": 3,
        "title": "성산 & 우도",
        "description": "성산일출봉, 우도 자전거 투어",
        "meals": "조식",
        "stay": "제주 3성급"
      },
      {
        "day": 4,
        "title": "제주 시내 → 귀국",
        "description": "흑돼지 거리 방문 후 공항 이동",
        "meals": "조식",
        "stay": "-"
      }
    ],
    "included": [
      "왕복 항공권",
      "3성급 호텔 3박 (조식)",
      "전용 차량",
      "여행자 보험"
    ],
    "excluded": [
      "중식·석식",
      "선택 관광",
      "개인 경비"
    ],
    "marketPricePerPerson": null,
    "pricePerPerson": 490000,
    "childPricePerPerson": 390000,
    "depositPerPerson": 100000,
    "pricing": {
      "weekendSurcharge": 0,
      "peakSurcharge": 50000
    }
  }
];

export const getProductById = (id: string) => INHOUSE_PRODUCTS.find((p) => p.id === id);
