// 상품·카테고리·설정 값은 어드민에서 게시한 콘텐츠 파일(src/data/content/*.json)에서 읽음. 이 파일은 타입과 계산 함수만 관리
import contentProducts from "@/data/content/products.json";
import contentCategories from "@/data/content/categories.json";
import contentSettings from "@/data/content/settings.json";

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
export const INHOUSE_ENABLED: boolean = contentSettings.inhouseEnabled;

// ── 출발일·요금 규칙 (샘플) ───────────────────────────────────────────
// 1인 요금 = 기본가(비수기·평일 출발·2인 1실) + 해당하는 추가 요금
// 정적 데이터라 잔여석은 관리하지 않음 → 좌석·객실은 예약 문의 시 확정
export const DEPARTURE_WINDOW: { from: string; to: string } = contentSettings.departureWindow;

export const PEAK_PERIODS: { from: string; to: string; label: string }[] = contentSettings.peakPeriods;

export const WEEKEND_DEPARTURE_DAYS: number[] = contentSettings.weekendDepartureDays; // 금·토 출발 (0=일요일)

export interface PricingRule {
  weekendSurcharge: number; // 금·토 출발 1인 추가 요금
  peakSurcharge: number; // 성수기 출발 1인 추가 요금
}

// 샘플 데이터: 실제 판매 상품으로 교체 전까지
//  · 화면에 '샘플' 배지·안내 문구 노출
//  · 상세 페이지는 검색 노출 제외(noindex) + 사이트맵 제외
export const PRODUCTS_ARE_SAMPLE: boolean = contentSettings.productsAreSample;

// 상품 페이지를 검색·사이트맵에 노출해도 되는지 (공개 + 실제 상품일 때만)
export const PRODUCT_PAGES_INDEXABLE = INHOUSE_ENABLED && !PRODUCTS_ARE_SAMPLE;

// 취소·환불 안내 — 상품별 규정이 확정되면 상품 데이터로 옮길 것
export const CANCELLATION_NOTICE: string = contentSettings.cancellationNotice;

// 하루 안의 세부 일정 한 줄 (시간은 비워도 됨, 예: "09:00")
export interface ScheduleItem {
  time: string;
  text: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string; // 하루 요약 (선택)
  schedule?: ScheduleItem[]; // 시간대별 세부 일정 (어드민에서 입력)
  meals: string;
  stay: string; // 숙박 (귀국일은 "-")
}

// 상품 카테고리(지역) — 어드민에서 추가·이름 변경·순서·숨김. 숨긴 카테고리의 상품은 사이트에 노출하지 않음
export type ProductRegion = string;

interface ContentCategory {
  id: string;
  name: string;
  visible: boolean;
  sortOrder: number;
}

const VISIBLE_CATEGORIES = (contentCategories as ContentCategory[]).filter((c) => c.visible).sort((a, b) => a.sortOrder - b.sortOrder);

export const PRODUCT_REGIONS: { key: ProductRegion; label: string }[] = VISIBLE_CATEGORIES.map((c) => ({ key: c.id, label: c.name }));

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

// 게시 상태(published)이고 보이는 카테고리에 속한 상품만, 어드민에서 정한 순서대로
interface ContentProduct extends InhouseProduct {
  status: "draft" | "published" | "hidden";
  sortOrder: number;
}

const visibleRegionIds = new Set(VISIBLE_CATEGORIES.map((c) => c.id));

// 관리용 필드(status·sortOrder)를 뺀 사이트용 상품
function toProduct(p: ContentProduct): InhouseProduct {
  const copy: Partial<ContentProduct> = { ...p };
  delete copy.status;
  delete copy.sortOrder;
  return copy as InhouseProduct;
}

export const INHOUSE_PRODUCTS: InhouseProduct[] = (contentProducts as ContentProduct[])
  .filter((p) => p.status === "published" && visibleRegionIds.has(p.region))
  .sort((a, b) => a.sortOrder - b.sortOrder)
  .map(toProduct);

export const getProductById = (id: string) => INHOUSE_PRODUCTS.find((p) => p.id === id);
