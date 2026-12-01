import { CITIES, LAST_UPDATED, isServerProduction, type RegionKey } from "@/data/japanData";
import { ESIM_PLAN_COUNT, ESIM_PROVIDER_COUNT } from "@/lib/esim";
import { PRODUCT_REGIONS, type ProductRegion } from "@/data/products";

// ── 사업자 정보: 인하우스 상품 판매 전 반드시 실제 값으로 교체 ───────────────
// 여행상품 직접 판매 시 전자상거래법상 표시 항목:
// 상호·대표자·주소·전화·이메일·사업자등록번호·통신판매업 신고번호·호스팅 제공자 (+ 관광사업(여행업) 등록번호)
export const BUSINESS_INFO = {
  companyName: "(입력 필요)",
  ceo: "(입력 필요)",
  address: "서울시 중구 세종대로 20길 15 건설회관",
  phone: "02-722-7167",
  email: "(입력 필요)",
  csHours: "운영시간 (입력 필요)",
  bizNumber: "(입력 필요)",
  mailOrderNumber: "(입력 필요)",
  tourismNumber: "(입력 필요)",
  hostingProvider: "Cloudflare",
};

// 아직 실제 값을 넣지 않은 항목인지 (화면에는 채워진 항목만 노출)
export const isFilled = (value: string) => value !== "" && !value.includes("입력 필요");

// 문의 채널 (헤더·푸터·회사 소개의 '문의하기'가 연결되는 곳)
export const CONTACT_CHANNELS = [
  { key: "kakao", label: "카카오톡 오픈채팅", href: "https://open.kakao.com/o/sXpN0Acg" },
  { key: "naver_talk", label: "네이버 톡톡", href: "https://talk.naver.com/w5ytyh" },
] as const;

// 공식 SNS·채널 — 주소를 넣은 항목만 푸터에 노출 (빈 문자열이면 숨김)
export const SOCIAL_LINKS: { label: string; href: string }[] = [
  { label: "네이버 블로그", href: "https://blog.naver.com/serotravel" },
  { label: "인스타그램", href: "" },
  { label: "유튜브", href: "" },
];

// ── 인하우스 전환 링크 (예: 카카오톡 채널·구글폼·네이버 카페) ─────────────────
export const INHOUSE_LINKS = {
  quote: "https://example.com/your-quote-form",
  booking: "https://example.com/your-booking-inquiry",
  community: "https://example.com/your-community",
};

// 자리표시자 링크는 화면에 노출하지 않음 (실제 주소 입력 시 자동 노출)
export const isPlaceholderUrl = (url: string) => url.includes("example.com");

if (isServerProduction && Object.values(INHOUSE_LINKS).some(isPlaceholderUrl)) {
  console.warn("[siteContent] INHOUSE_LINKS에 example.com 자리표시자 링크가 남아 있습니다.");
}

// 히어로 신뢰 배지 — 사실인 문구만 사용 (근거 없는 누적 수치·보장 문구 금지)
export const HERO_BADGES = [
  `eSIM 판매처 ${ESIM_PROVIDER_COUNT}곳 · 요금제 ${ESIM_PLAN_COUNT}개`,
  "1인 가격순 정렬",
  "요금제마다 가격 확인일 표시",
];

export const UPCOMING_DESTINATIONS: { label: string; flag: string; region: RegionKey }[] = [
  { label: "베트남 다낭", flag: "🇻🇳", region: "vietnam" },
  { label: "태국 방콕", flag: "🇹🇭", region: "thailand" },
  { label: "프랑스 파리", flag: "🇫🇷", region: "europe" },
];

// 상품 지역 필터 (전체 + 상품 지역)
export type RegionFilter = "all" | ProductRegion;

export const REGION_FILTERS: { key: RegionFilter; label: string }[] = [{ key: "all", label: "전체" }, ...PRODUCT_REGIONS];


// ── 여행 팁 & 자주 묻는 질문 ─────────────────────────────────────────────
// 운영팀이 직접 확인한 내용만 (후기·조회수·좋아요 등 사용자 활동 수치는 실제 데이터가 생기기 전까지 넣지 않음)
export interface CityTip {
  citySlug: string;
  cityName: string;
  telecom: string;
  transport: string;
}

export const CITY_TIPS: CityTip[] = CITIES.map((city) => ({
  citySlug: city.slug,
  cityName: city.name,
  telecom: city.esimTip,
  transport: city.transitTip,
}));

export const TIPS_UPDATED = LAST_UPDATED;

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "price-basis",
    question: "가격은 어떤 기준인가요?",
    answer:
      "eSIM·포켓 와이파이·통신사 로밍은 판매처·통신사 공식 정보에서 확인한 가격이고, 요금제마다 확인 시각을 표시해요. 대중교통(공항 왕복 + 시내 패스)은 운영사 공식 요금으로 계산해요. 렌터카는 대형 렌터카 공식 정가에 면책보상을 더한 참고값이고, 실제 가격은 비교 사이트 검색으로 확인할 수 있어요. 최종 결제 금액은 판매처 결제 화면 기준이에요.",
  },
  {
    id: "ranking",
    question: "순위는 어떻게 정해지나요?",
    answer: "같은 일정·데이터 조건에서 1인 가격이 낮은 순서로만 정렬해요.",
  },
  {
    id: "esim-check",
    question: "내 휴대폰이 eSIM을 지원하는지 어떻게 확인하나요?",
    answer:
      "아이폰은 설정 → 일반 → 정보에 'EID' 항목이 보이면 지원해요. 갤럭시는 설정 → 연결 → SIM 관리자에 'eSIM 추가'가 보이면 지원해요. 같은 기종이라도 출시 국가나 구입 경로에 따라 다를 수 있으니 판매처의 호환 기종 목록도 함께 확인하세요.",
  },
  {
    id: "esim-install",
    question: "eSIM은 언제 설치하나요?",
    answer:
      "대부분의 판매처는 출국 전에 QR 코드로 미리 설치하고, 일본에 도착한 뒤 해당 회선의 데이터 로밍을 켜도록 안내해요. 사용 기간이 설치 시점부터 시작되는지 현지 첫 연결부터 시작되는지는 판매처마다 다르니 구매 전에 확인하세요.",
  },
  {
    id: "no-esim",
    question: "eSIM이 안 되는 휴대폰이 있으면 어떻게 하나요?",
    answer:
      "계산기의 통신 수단에서 '포켓 와이파이'를 고르면 판매처별 포켓 와이파이 요금을 비교해요. 1대를 일행이 나눠 쓰기 때문에 eSIM이 안 되는 휴대폰도 함께 쓸 수 있어요.",
  },
  {
    id: "wifi-vs-esim",
    question: "포켓 와이파이와 eSIM 중 무엇이 더 싼가요?",
    answer:
      "eSIM은 1인당 1개씩 필요하고, 포켓 와이파이는 기기 1대를 여럿이 나눠 써요. 그래서 인원이 많을수록 포켓 와이파이가 유리해질 수 있어요. 계산기가 인원과 일정에 맞춰 1인 금액으로 자동 비교해요.",
  },
  {
    id: "rental-class",
    question: "렌터카 차종과 대여 일수는 어떻게 정해지나요?",
    answer:
      "1~2명은 경차(4인승), 3~4명은 소형차(5인승), 5~6명은 미니밴(7인승) 1대 기준이에요. 대여 일수는 도착일에 빌려 출국일에 반납하는 기준(여행 일수 − 1일)으로 계산하고, 1인 금액으로 나눠 보여드려요.",
  },
  {
    id: "rental-docs",
    question: "일본에서 렌터카를 빌리려면 무엇이 필요한가요?",
    answer:
      "한국 운전면허증만으로는 운전할 수 없어요. 출국 전에 국제운전면허증을 발급받고, 한국 운전면허증과 여권을 함께 챙기세요. 6세 미만 어린이는 카시트가 의무라 예약할 때 함께 신청하세요.",
  },
];
