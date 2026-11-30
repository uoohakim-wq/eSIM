import {
  AFFILIATE_LINKS,
  TELECOM_RATES,
  getRentalCarClass,
  type CityData,
  type RentalCarClass,
} from "@/data/japanData";
import { cheapestRoaming, matchEsimPlans, DATA_NEED_LABEL, DEFAULT_FILTERS, type DataNeed } from "@/lib/esim";
import { CHANNEL_LABELS } from "@/data/esimPlans";
import { roundTo10 } from "@/lib/format";
import { rentalDaysForTrip } from "@/lib/rental";

export type TelecomKey = "esim" | "wifi" | "roaming";

export interface TelecomOption {
  key: TelecomKey;
  label: string;
  detail: string | null; // 요금제 출처 (예: "Airalo · 총 5GB · 7일")
  isEstimate: boolean; // true = 요금표 없이 평균 시세로 계산
  total: number; // 일행 전체
  perPerson: number;
  link: string | null; // 로밍은 제휴 링크 없음
}

export interface TripQuote {
  telecom: {
    roaming: TelecomOption;
    esim: TelecomOption | null; // eSIM 미지원 폰 포함 시 null
    wifi: TelecomOption;
    best: TelecomOption;
    savedTotal: number; // 로밍 대비 일행 전체 절약액
    savedPerPerson: number;
  };
  transport: {
    transitPerPerson: number;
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
  };

  let esim: TelecomOption | null = null;
  if (!noEsimSupport) {
    const esimPlan = matchEsimPlans(days, { ...DEFAULT_FILTERS, dataNeed })[0];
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
    };
  }

  const wifiTotal = TELECOM_RATES.pocketWifiDailyTotal * days;
  const wifi: TelecomOption = {
    key: "wifi",
    label: "포켓 와이파이",
    detail: null,
    isEstimate: true,
    total: wifiTotal,
    perPerson: perPerson(wifiTotal),
    link: AFFILIATE_LINKS.pocketWifi,
  };

  // 동률이면 앞쪽(eSIM → 포켓 와이파이 → 로밍)을 우선
  const candidates = [esim, wifi, roaming].filter((o): o is TelecomOption => o !== null);
  const best = candidates.reduce((acc, o) => (o.total < acc.total ? o : acc));

  const transitPerPerson = city.transitDailyPerPerson * days;
  const car = getRentalCarClass(people);
  // 도착일 대여 → 출국일 반납 (24시간 단위) = 여행 일수 - 1일
  const rentalDays = rentalDaysForTrip(days);
  const carTotal = city.rentalCarDaily[car.key] * rentalDays;
  const rentalPerPerson = perPerson(carTotal);

  const withTransit = best.perPerson + transitPerPerson;
  const withRental = best.perPerson + rentalPerPerson;

  return {
    telecom: {
      roaming,
      esim,
      wifi,
      best,
      savedTotal: roaming.total - best.total,
      savedPerPerson: roaming.perPerson - best.perPerson,
    },
    transport: { transitPerPerson, car, rentalDays, carTotal, rentalPerPerson },
    perPerson: { withTransit, withRental, lowest: Math.min(withTransit, withRental) },
  };
}
