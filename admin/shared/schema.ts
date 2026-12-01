// 어드민 콘텐츠 형식 — 서버(저장·게시 전 검증)와 화면(입력 중 검증)이 같은 규칙을 씀.
// 게시하면 이 형식 그대로 공개 사이트의 src/data/content/*.json 이 됨.
import { z } from "zod";

// 기본 오류 문구를 한국어로 (빠진 값·형식 오류)
z.setErrorMap((issue, ctx) => {
  if (issue.code === z.ZodIssueCode.invalid_type) {
    return { message: issue.received === "undefined" || issue.received === "null" ? "필수 입력" : "형식이 맞지 않아요" };
  }
  if (issue.code === z.ZodIssueCode.invalid_enum_value) return { message: "허용되지 않은 값이에요" };
  return { message: ctx.defaultError };
});

const slug = z
  .string()
  .trim()
  .min(2, "2자 이상")
  .max(60, "60자 이하")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "영문 소문자·숫자·하이픈(-)만 쓸 수 있어요");
const text = (max: number) => z.string().trim().min(1, "필수 입력").max(max, `${max}자 이하`);
const won = z.number({ invalid_type_error: "숫자를 입력하세요" }).int("정수로 입력하세요").min(0).max(100_000_000);
const httpsUrl = z
  .string()
  .trim()
  .url("올바른 주소가 아니에요")
  .refine((u) => u.startsWith("https://"), "https:// 주소만 쓸 수 있어요");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD 형식");

export const PRODUCT_STATUSES = ["draft", "published", "hidden"] as const;
export const STATUS_LABELS: Record<(typeof PRODUCT_STATUSES)[number], string> = {
  draft: "작성 중",
  published: "공개",
  hidden: "숨김",
};

export const scheduleItemSchema = z.object({
  time: z.string().trim().max(20),
  text: text(200),
});

export const itineraryDaySchema = z.object({
  day: z.number().int().min(1),
  title: text(80),
  description: z.string().max(1000),
  schedule: z.array(scheduleItemSchema).max(30).optional(),
  meals: z.string().max(80),
  stay: z.string().max(80),
});

export const productSchema = z
  .object({
    id: slug,
    region: slug,
    citySlug: z.string().nullable(),
    cityLabel: text(60),
    title: text(80),
    summary: text(160),
    description: z.string().max(5000),
    images: z.array(httpsUrl).min(1, "이미지를 1장 이상 넣으세요").max(12),
    nights: z.number().int().min(0).max(60),
    days: z.number().int().min(1).max(62),
    departure: text(120),
    tags: z.array(text(20)).max(10),
    includes: z.object({ flight: z.boolean(), hotel4: z.boolean(), pickup: z.boolean() }),
    highlights: z.array(text(200)).max(20),
    itinerary: z.array(itineraryDaySchema).max(62),
    included: z.array(text(200)).max(40),
    excluded: z.array(text(200)).max(40),
    marketPricePerPerson: won.nullable(),
    pricePerPerson: won,
    childPricePerPerson: won.nullable(),
    depositPerPerson: won,
    pricing: z.object({ weekendSurcharge: won, peakSurcharge: won }),
    status: z.enum(PRODUCT_STATUSES),
    sortOrder: z.number().int(),
  })
  .refine((p) => p.days >= p.nights, { message: "일수는 박수보다 작을 수 없어요", path: ["days"] });

export const categorySchema = z.object({
  id: slug,
  name: text(20),
  visible: z.boolean(),
  sortOrder: z.number().int(),
});

export const boardSchema = z.object({
  id: slug,
  name: text(30),
  description: z.string().max(200),
  visible: z.boolean(),
  sortOrder: z.number().int(),
});

export const settingsSchema = z.object({
  inhouseEnabled: z.boolean(),
  productsAreSample: z.boolean(),
  departureWindow: z.object({ from: isoDate, to: isoDate }).refine((w) => w.from <= w.to, "시작일이 종료일보다 늦어요"),
  peakPeriods: z.array(z.object({ from: isoDate, to: isoDate, label: text(30) })).max(20),
  weekendDepartureDays: z.array(z.number().int().min(0).max(6)).max(7),
  cancellationNotice: text(500),
  business: z.object({
    companyName: z.string().max(60),
    ceo: z.string().max(30),
    address: z.string().max(120),
    phone: z.string().max(30),
    email: z.string().max(80),
    csHours: z.string().max(60),
    bizNumber: z.string().max(30),
    mailOrderNumber: z.string().max(40),
    tourismNumber: z.string().max(40),
    hostingProvider: z.string().max(40),
  }),
  contactChannels: z
    .array(z.object({ key: z.string().regex(/^[a-z0-9_-]{2,30}$/, "영문 소문자·숫자·_·-만"), label: text(30), href: httpsUrl }))
    .max(6),
  socialLinks: z.array(z.object({ label: text(30), href: z.union([httpsUrl, z.literal("")]) })).max(10),
});

export const productsSchema = z.array(productSchema).max(500);
export const categoriesSchema = z.array(categorySchema).max(50);
export const communitySchema = z.object({ boards: z.array(boardSchema).max(50) });

export type Product = z.infer<typeof productSchema>;
export type ItineraryDay = z.infer<typeof itineraryDaySchema>;
export type ScheduleItem = z.infer<typeof scheduleItemSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Board = z.infer<typeof boardSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Community = z.infer<typeof communitySchema>;

export interface ContentBundle {
  products: Product[];
  categories: Category[];
  community: Community;
  settings: Settings;
}

export const CONTENT_KINDS = ["products", "categories", "community", "settings"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

export const KIND_SCHEMAS = {
  products: productsSchema,
  categories: categoriesSchema,
  community: communitySchema,
  settings: settingsSchema,
} as const;

export const KIND_LABELS: Record<ContentKind, string> = {
  products: "여행 상품",
  categories: "카테고리",
  community: "커뮤니티 게시판",
  settings: "사이트 설정",
};

const dupes = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);

// 여러 문서 사이의 규칙 (형식 검증 뒤에 확인)
export function crossCheck(bundle: ContentBundle): string[] {
  const errors: string[] = [];
  const categoryIds = new Set(bundle.categories.map((c) => c.id));
  for (const id of dupes(bundle.products.map((p) => p.id))) errors.push(`상품 주소(id) "${id}"가 중복돼요`);
  for (const id of dupes(bundle.categories.map((c) => c.id))) errors.push(`카테고리 id "${id}"가 중복돼요`);
  for (const id of dupes(bundle.community.boards.map((b) => b.id))) errors.push(`게시판 id "${id}"가 중복돼요`);
  for (const p of bundle.products) {
    if (!categoryIds.has(p.region)) errors.push(`상품 "${p.title}"의 카테고리 "${p.region}"가 없어요`);
  }
  return errors;
}

// 사람이 읽을 수 있는 검증 오류 목록
export function formatZodError(error: z.ZodError, prefix = ""): string[] {
  return error.issues.map((i) => `${prefix}${i.path.join(".") || "(전체)"}: ${i.message}`);
}

export const emptyProduct = (region: string, sortOrder: number): Product => ({
  id: "",
  region,
  citySlug: null,
  cityLabel: "",
  title: "",
  summary: "",
  description: "",
  images: [],
  nights: 3,
  days: 4,
  departure: "출발일 문의 시 확정",
  tags: [],
  includes: { flight: false, hotel4: false, pickup: false },
  highlights: [],
  itinerary: [],
  included: [],
  excluded: [],
  marketPricePerPerson: null,
  pricePerPerson: 0,
  childPricePerPerson: null,
  depositPerPerson: 0,
  pricing: { weekendSurcharge: 0, peakSurcharge: 0 },
  status: "draft",
  sortOrder,
});
