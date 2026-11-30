import {
  AFFILIATE_LINKS,
  POCKET_WIFI,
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
import { CHANNEL_LABELS, ROAMING_PLANS } from "@/data/esimPlans";
import { roundTo10 } from "@/lib/format";
import { rentalDaysForTrip } from "@/lib/rental";
import { pocketWifiTotalKrw, rentalDailyKrw, transitQuote, type TransitQuote } from "@/lib/transit";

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
}

export interface TripQuote {
  telecom: {
    roaming: TelecomOption;
    esim: TelecomOption | null; // eSIM 미지원 폰 포함 시 null
    wifi: TelecomOption;
    best: TelecomOption;
    savedTotal: number; // 로밍 대비 일행 전체 절약액
    savedPerPerson: number;
    ranked: RankedTelecom[]; // 1인 가격순 (eSIM은 조건에 맞는 요금제 전부)
    comparedPlans: number; // 실제로 비교한 요금제 수 (eSIM 판매처 요금제 + 로밍 상품, 조건 무관)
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
  noEsimSupport: boolean,
  dataNeed: DataNeed = DEFAULT_FILTERS.dataNeed,
): TripQuote {
  const perPerson = (total: number) => roundTo10(total / people);

  // 로밍·eSIM은 요금표의 실제 요금제 기준 (아래 비교 목록과 같은 데이터 조건) → 없을 때만 평균 시세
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

  let esim: TelecomOption | null = null;
  const esimMatches = noEsimSupport ? [] : matchEsimPlans(days, { ...DEFAULT_FILTERS, dataNeed });
  if (!noEsimSupport) {
    const esimPlan = esimMatches[0];
    const esimPer = esimPlan?.price ?? TELECOM_RATES.esimDailyPerPerson * days;
    esim = {
      key: "esim",
      label: "일본 eSIM",
      detail: esimPlan
        ? `${esimPlan.plan.provider} ${esimPlan.plan.name}` +
          (esimPlan.offers.length > 1 ? ` · ${CHANNEL_LABELS[esimPlan.offer.channel]}` : "")
        : null,
      isEstimate: !esimPlan,
      total: esimPer * people,
      perPerson: esimPer,
      link: esimPlan?.offer.url ?? AFFILIATE_LINKS.esimGlobal,
      isAffiliate: esimPlan?.offer.isAffiliate ?? false,
    };
  }

  // 포켓 와이파이: 공식 요금 (1대 대여료를 인원수로 나눔)
  const wifiTotal = pocketWifiTotalKrw(days);
  const wifi: TelecomOption = {
    key: "wifi",
    label: "포켓 와이파이",
    detail: `${POCKET_WIFI.provider} ${POCKET_WIFI.plan}`,
    isEstimate: false,
    total: wifiTotal,
    perPerson: perPerson(wifiTotal),
    link: POCKET_WIFI.url,
    isAffiliate: POCKET_WIFI.isAffiliate,
  };

  // 동률이면 앞쪽(eSIM → 포켓 와이파이 → 로밍)을 우선
  const candidates = [esim, wifi, roaming].filter((o): o is TelecomOption => o !== null);
  const best = candidates.reduce((acc, o) => (o.total < acc.total ? o : acc));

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

  // 비교 근거: 조건에 맞는 eSIM 요금제 전부 + 포켓 와이파이 + 로밍 최저를 1인 가격순으로
  const ranked: RankedTelecom[] = [
    ...esimMatches.map((m) => ({
      id: m.plan.id,
      kind: "esim" as const,
      title: m.plan.provider,
      detail: m.plan.name + (m.offers.length > 1 ? ` · ${CHANNEL_LABELS[m.offer.channel]}` : ""),
      perPerson: m.price,
      isEstimate: false,
    })),
    {
      id: "wifi",
      kind: "wifi" as const,
      title: "포켓 와이파이",
      detail: `${POCKET_WIFI.provider} ${POCKET_WIFI.plan}` + (people > 1 ? ` · 1대를 ${people}명이 나눠 쓰기` : " · 1대"),
      perPerson: wifi.perPerson,
      isEstimate: false,
    },
    {
      id: "roaming",
      kind: "roaming" as const,
      title: "통신사 로밍",
      detail: roaming.detail ?? "평균 시세",
      perPerson: roaming.perPerson,
      isEstimate: roaming.isEstimate,
    },
  ].sort((a, b) => a.perPerson - b.perPerson);

  return {
    telecom: {
      roaming,
      esim,
      wifi,
      best,
      savedTotal: roaming.total - best.total,
      savedPerPerson: roaming.perPerson - best.perPerson,
      ranked,
      comparedPlans: (noEsimSupport ? 0 : ESIM_PLAN_COUNT) + ROAMING_PLANS.length + 1,
    },
    transport: { transitPerPerson, transit, car, rentalDays, carTotal, rentalPerPerson },
    perPerson: { withTransit, withRental, lowest: Math.min(withTransit, withRental) },
  };
}
