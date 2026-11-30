import {
  AFFILIATE_LINKS,
  TELECOM_RATES,
  getRentalCarClass,
  type CityData,
  type RentalCarClass,
} from "@/data/japanData";
import {
  cheapestRoaming,
  matchEsimPlans,
  DATA_NEED_LABEL,
  DEFAULT_FILTERS,
  ESIM_PLAN_COUNT,
  type DataNeed,
} from "@/lib/esim";
import { CHANNEL_LABELS, ESIM_PLANS, ROAMING_PLANS } from "@/data/esimPlans";

const ESIM_PROVIDERS = [...new Set(ESIM_PLANS.map((p) => p.provider))];
import { roundTo10 } from "@/lib/format";
import { rentalDaysForTrip } from "@/lib/rental";
import { rentalDailyKrw, transitQuote, type TransitQuote } from "@/lib/transit";
import { matchWifiPlans } from "@/lib/wifi";
import { PICKUP_LABELS, WIFI_PLANS, WIFI_PROVIDERS } from "@/data/wifiPlans";

export type TelecomKey = "esim" | "wifi" | "roaming";

export interface TelecomOption {
  key: TelecomKey;
  label: string;
  detail: string | null; // 요금제 출처 (예: "Airalo · 총 5GB · 7일")
  isEstimate: boolean; // true = 요금표 없이 평균 시세로 계산
  total: number; // 일행 전체
  perPerson: number;
  link: string | null; // 로밍은 링크 없음
  isAffiliate: boolean; // 링크가 제휴 링크인지 (rel sponsored 여부)
}

// 계산기 "비교 근거" 목록 한 줄: eSIM 요금제·포켓 와이파이·로밍을 같은 1인 기준으로 한 줄 세우기
export interface RankedTelecom {
  id: string;
  kind: TelecomKey;
  title: string; // 판매처 또는 수단 이름
  detail: string; // 요금제·계산 방식
  perPerson: number;
  isEstimate: boolean;
  link: string | null; // 판매처 상품 페이지 (로밍은 비교 기준이라 없음)
  isAffiliate: boolean;
}

export type TelecomType = "esim" | "wifi";

export const TELECOM_TYPES: { key: TelecomType; label: string }[] = [
  { key: "esim", label: "eSIM" },
  { key: "wifi", label: "포켓 와이파이" },
];

export interface TripQuote {
  telecom: {
    type: TelecomType;
    roaming: TelecomOption;
    primary: TelecomOption; // 선택한 통신 수단(eSIM 또는 포켓 와이파이)의 최저가
    best: TelecomOption; // primary와 로밍 중 더 싼 쪽
    savedTotal: number; // 로밍 대비 일행 전체 절약액
    savedPerPerson: number;
    ranked: RankedTelecom[]; // 선택한 수단의 조건 맞는 요금제 전부 + 로밍 최저, 1인 가격순
    comparedPlans: number; // 비교한 요금제 수 (선택 수단 요금표 + 로밍 상품, 조건 무관)
    providers: string[]; // 비교한 판매처
  };
  transport: {
    transitPerPerson: number;
    transit: TransitQuote;
    car: RentalCarClass;
    rentalDays: number;
    carTotal: number; // 차량 1대 전체 대여 기간
    rentalPerPerson: number;
  };
  perPerson: {
    withTransit: number; // 최저 통신 + 대중교통
    withRental: number; // 최저 통신 + 렌터카
    lowest: number;
  };
}

export function quoteTrip(
  city: CityData,
  days: number,
  people: number,
  type: TelecomType,
  dataNeed: DataNeed = DEFAULT_FILTERS.dataNeed,
): TripQuote {
  const perPerson = (total: number) => roundTo10(total / people);

  // 로밍 기준선: 요금표의 실제 상품 (같은 데이터 조건) → 없을 때만 평균 단가
  const roamingPlan = cheapestRoaming(days, dataNeed);
  const roamingPer = roamingPlan?.price ?? TELECOM_RATES.roamingDailyPerPerson * days;
  const roaming: TelecomOption = {
    key: "roaming",
    label: "통신사 로밍",
    detail: roamingPlan
      ? `${roamingPlan.plan.provider} ${roamingPlan.plan.name}` +
        (roamingPlan.basis !== dataNeed ? ` · 로밍은 ${DATA_NEED_LABEL[roamingPlan.basis]} 기준` : "")
      : null,
    isEstimate: !roamingPlan,
    total: roamingPer * people,
    perPerson: roamingPer,
    link: null,
    isAffiliate: false,
  };

  let primary: TelecomOption;
  let typeRows: RankedTelecom[];
  let typePlanCount: number;
  let providers: string[];

  if (type === "esim") {
    // eSIM: 1인 1개씩 (아래 eSIM 비교 목록과 같은 데이터)
    const matches = matchEsimPlans(days, { ...DEFAULT_FILTERS, dataNeed });
    const top = matches[0];
    const per = top?.price ?? TELECOM_RATES.esimDailyPerPerson * days;
    primary = {
      key: "esim",
      label: "일본 eSIM",
      detail: top
        ? `${top.plan.provider} ${top.plan.name}` + (top.offers.length > 1 ? ` · ${CHANNEL_LABELS[top.offer.channel]}` : "")
        : null,
      isEstimate: !top,
      total: per * people,
      perPerson: per,
      link: top?.offer.url ?? AFFILIATE_LINKS.esimGlobal,
      isAffiliate: top?.offer.isAffiliate ?? false,
    };
    typeRows = matches.map((m) => ({
      id: m.plan.id,
      kind: "esim" as const,
      title: m.plan.provider,
      detail: m.plan.name + (m.offers.length > 1 ? ` · ${CHANNEL_LABELS[m.offer.channel]}` : ""),
      perPerson: m.price,
      isEstimate: false,
      link: m.offer.url,
      isAffiliate: m.offer.isAffiliate,
    }));
    typePlanCount = ESIM_PLAN_COUNT;
    providers = ESIM_PROVIDERS;
  } else {
    // 포켓 와이파이: 1대를 일행이 나눠 씀 (1인 = 대여료 ÷ 인원)
    const matches = matchWifiPlans(days, people, dataNeed);
    const top = matches[0];
    const total = top?.total ?? 0;
    primary = {
      key: "wifi",
      label: "포켓 와이파이",
      detail: top ? `${top.plan.provider} ${top.plan.name}` : null,
      isEstimate: false,
      total,
      perPerson: perPerson(total),
      link: top?.plan.url ?? null,
      isAffiliate: top?.plan.isAffiliate ?? false,
    };
    typeRows = matches.map((m) => ({
      id: m.plan.id,
      kind: "wifi" as const,
      title: m.plan.provider,
      detail: `${m.plan.name} · ${PICKUP_LABELS[m.plan.pickup]}` + (people > 1 ? ` · 1대를 ${people}명이 나눠 쓰기` : ""),
      perPerson: m.perPerson,
      isEstimate: false,
      link: m.plan.url,
      isAffiliate: m.plan.isAffiliate,
    }));
    typePlanCount = WIFI_PLANS.length;
    providers = WIFI_PROVIDERS;
  }

  // 선택 수단에 조건 맞는 요금제가 없으면 로밍이 최저
  const best = typeRows.length > 0 && primary.total <= roaming.total ? primary : roaming;

  // 운영사 공식 요금 기준 (공항 왕복 + 시내 패스)
  const transit = transitQuote(city, days);
  const transitPerPerson = transit.totalKrw;
  const car = getRentalCarClass(people);
  // 도착일 대여 → 출국일 반납 (24시간 단위) = 여행 일수 - 1일
  const rentalDays = rentalDaysForTrip(days);
  const carTotal = rentalDailyKrw(city, car.key) * rentalDays;
  const rentalPerPerson = perPerson(carTotal);

  const withTransit = best.perPerson + transitPerPerson;
  const withRental = best.perPerson + rentalPerPerson;

  // 비교 근거: 선택 수단의 조건 맞는 요금제 전부 + 로밍 최저를 1인 가격순으로
  const ranked: RankedTelecom[] = [
    ...typeRows,
    {
      id: "roaming",
      kind: "roaming" as const,
      title: "통신사 로밍",
      detail: roaming.detail ?? "평균 시세",
      perPerson: roaming.perPerson,
      isEstimate: roaming.isEstimate,
      link: null,
      isAffiliate: false,
    },
  ].sort((a, b) => a.perPerson - b.perPerson);

  return {
    telecom: {
      type,
      roaming,
      primary,
      best,
      savedTotal: roaming.total - best.total,
      savedPerPerson: roaming.perPerson - best.perPerson,
      ranked,
      comparedPlans: typePlanCount + ROAMING_PLANS.length,
      providers: [...providers, "통신사 로밍"],
    },
    transport: { transitPerPerson, transit, car, rentalDays, carTotal, rentalPerPerson },
    perPerson: { withTransit, withRental, lowest: Math.min(withTransit, withRental) },
  };
}
