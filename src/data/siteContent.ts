import { CITIES, LAST_UPDATED, isServerProduction, type RegionKey } from "@/data/japanData";
import { ESIM_PLAN_COUNT, ESIM_PROVIDER_COUNT } from "@/lib/esim";

// ── 사업자 정보: 인하우스 상품 판매 전 반드시 실제 값으로 교체 ───────────────
// 여행상품 직접 판매 시 전자상거래법상 표시 항목:
// 상호·대표자·주소·전화·이메일·사업자등록번호·통신판매업 신고번호·호스팅 제공자 (+ 관광사업(여행업) 등록번호)
export const BUSINESS_INFO = {
  companyName: "(입력 필요)",
  ceo: "(입력 필요)",
  address: "(입력 필요)",
  phone: "(입력 필요)",
  email: "(입력 필요)",
  csHours: "운영시간 (입력 필요)",
  bizNumber: "(입력 필요)",
  mailOrderNumber: "(입력 필요)",
  tourismNumber: "(입력 필요)",
  hostingProvider: "Cloudflare",
};

// 공식 SNS·채널 — 주소를 넣은 항목만 푸터에 노출 (빈 문자열이면 숨김)
export const SOCIAL_LINKS: { label: string; href: string }[] = [
  { label: "카카오톡 채널", href: "" },
  { label: "인스타그램", href: "" },
  { label: "네이버 블로그", href: "" },
  { label: "유튜브", href: "" },
];

// ── 인하우스 전환 링크 (예: 카카오톡 채널·구글폼·네이버 카페) ─────────────────
export const INHOUSE_LINKS = {
  quote: "https://example.com/your-quote-form",
  booking: "https://example.com/your-booking-inquiry",
  community: "https://example.com/your-community",
};

if (isServerProduction && Object.values(INHOUSE_LINKS).some((url) => url.includes("example.com"))) {
  console.warn("[siteContent] INHOUSE_LINKS에 example.com 자리표시자 링크가 남아 있습니다.");
}

// 히어로 신뢰 배지 — 사실인 문구만 사용 (근거 없는 누적 수치·보장 문구 금지)
export const HERO_BADGES = [
  `eSIM 판매처 ${ESIM_PROVIDER_COUNT}곳 · 요금제 ${ESIM_PLAN_COUNT}개`,
  "가격순 정렬 · 제휴 여부 무관",
  "요금제별 가격 확인일 표시",
];

export const UPCOMING_DESTINATIONS: { label: string; flag: string; region: RegionKey }[] = [
  { label: "베트남 다낭", flag: "🇻🇳", region: "vietnam" },
  { label: "태국 방콕", flag: "🇹🇭", region: "thailand" },
  { label: "프랑스 파리", flag: "🇫🇷", region: "europe" },
];

export type RegionFilter = "all" | RegionKey;

export const REGION_FILTERS: { key: RegionFilter; label: string }[] = [
  { key: "all", label: "전체" },
  { key: "japan", label: "일본" },
  { key: "vietnam", label: "베트남" },
  { key: "thailand", label: "태국" },
  { key: "europe", label: "유럽" },
];

// ── 커뮤니티 ─────────────────────────────────────────────────────────
export type CommunityTab = "review" | "tip" | "qna";

export const COMMUNITY_TABS: { key: CommunityTab; label: string }[] = [
  { key: "review", label: "실제 경비 후기" },
  { key: "tip", label: "최저가 꿀팁" },
  { key: "qna", label: "여행 Q&A" },
];

export interface CommunityPost {
  id: string;
  tab: CommunityTab;
  title: string;
  body: string[];
  tags: string[];
  author: string;
  date: string;
  views?: number;
  likes?: number;
  isExample: boolean; // true면 '예시 게시글' 배지 노출 (실제 후기로 교체 전까지)
}

const reviewExamples: CommunityPost[] = [
  {
    id: "review-tokyo",
    tab: "review",
    title: "도쿄 3박 4일 2인, 계산기 기준으로 통신·교통비 준비한 후기",
    body: ["로밍 대신 eSIM을 골라 2인 통신비를 줄이고, 교통은 스카이라이너+메트로 패스로 해결한 경비 정리 예시입니다."],
    tags: ["#일본도쿄", "#eSIM", "#교통패스"],
    author: "예시 작성자",
    date: "2026-11-20",
    views: 1240,
    likes: 86,
    isExample: true,
  },
  {
    id: "review-okinawa",
    tab: "review",
    title: "오키나와 3박 4일 4인 가족, 렌터카 vs 대중교통 비교 후기",
    body: ["4인 가족이면 소형차 1대가 대중교통보다 1인 비용이 낮았던 경우의 경비 정리 예시입니다."],
    tags: ["#일본오키나와", "#렌터카", "#가족여행"],
    author: "예시 작성자",
    date: "2026-11-18",
    views: 980,
    likes: 64,
    isExample: true,
  },
  {
    id: "review-sapporo",
    tab: "review",
    title: "삿포로 4박 5일 3인, 포켓 와이파이로 통신비 아낀 후기",
    body: ["3인 이상이면 포켓 와이파이 1대를 나눠 쓰는 쪽이 eSIM보다 저렴해지는 경우의 경비 정리 예시입니다."],
    tags: ["#일본삿포로", "#포켓와이파이", "#3인여행"],
    author: "예시 작성자",
    date: "2026-11-15",
    views: 720,
    likes: 41,
    isExample: true,
  },
];

// 최저가 꿀팁: 계산기 기준 데이터(도시별 실전 팁)에서 생성 — 실제 운영 콘텐츠
const tipPosts: CommunityPost[] = CITIES.map((city) => ({
  id: `tip-${city.slug}`,
  tab: "tip",
  title: `${city.name} 통신·교통 최저가 꿀팁`,
  body: [city.esimTip, city.transitTip],
  tags: [`#${city.countryName}${city.name}`, "#통신팁", "#교통팁"],
  author: "운영팀",
  date: LAST_UPDATED,
  isExample: false,
}));

const qnaPosts: CommunityPost[] = [
  {
    id: "qna-basis",
    tab: "qna",
    title: "계산기 가격은 어떤 기준인가요?",
    body: [
      "eSIM과 통신사 로밍은 판매처 공식 요금표에서 직접 확인한 가격이에요(요금제마다 확인일 표시). 포켓 와이파이·대중교통·렌터카는 평균 시세 추정치이고, 렌터카 실제 가격은 비교 사이트의 실시간 검색으로 연결해요. 최종 결제 금액은 판매처 기준이에요.",
    ],
    tags: ["#계산기준", "#시세갱신"],
    author: "운영팀",
    date: LAST_UPDATED,
    isExample: false,
  },
  {
    id: "qna-esim",
    tab: "qna",
    title: "eSIM이 안 되는 휴대폰이 있으면 어떻게 하나요?",
    body: ["계산기에서 'eSIM 미지원 휴대폰 포함'을 켜면 eSIM을 빼고 포켓 와이파이와 통신사 로밍만 비교해요."],
    tags: ["#eSIM", "#구형폰"],
    author: "운영팀",
    date: LAST_UPDATED,
    isExample: false,
  },
  {
    id: "qna-rental",
    tab: "qna",
    title: "렌터카 차종은 어떻게 정해지나요?",
    body: ["인원에 맞춰 1~2명은 경차(4인승), 3~4명은 소형차(5인승), 5~6명은 미니밴(7인승) 1대 기준으로 계산하고, 1인 금액으로 나눠 보여드려요."],
    tags: ["#렌터카", "#차종"],
    author: "운영팀",
    date: LAST_UPDATED,
    isExample: false,
  },
];

export const COMMUNITY_POSTS: CommunityPost[] = [...reviewExamples, ...tipPosts, ...qnaPosts];
