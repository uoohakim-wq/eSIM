import {
  AFFILIATE_LINKS,
  TELECOM_RATES,
  getRentalCarClass,
  type CityData,
  type RentalCarClass,
} from "@/data/japanData";
import { roundTo10 } from "@/lib/format";

export type TelecomKey = "esim" | "wifi" | "roaming";

export interface TelecomOption {
  key: TelecomKey;
  label: string;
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
    carTotal: number; // 차량 1대 전체 기간
    rentalPerPerson: number;
  };
  perPerson: {
    withTransit: number; // 최저 통신 + 대중교통
    withRental: number; // 최저 통신 + 렌터카
    lowest: number;
  };
}

export function quoteTrip(city: CityData, days: number, people: number, noEsimSupport: boolean): TripQuote {
  const perPerson = (total: number) => roundTo10(total / people);

  const roaming: TelecomOption = {
    key: "roaming",
    label: "통신사 로밍",
    total: TELECOM_RATES.roamingDailyPerPerson * days * people,
    perPerson: TELECOM_RATES.roamingDailyPerPerson * days,
    link: null,
  };
  const esim: TelecomOption | null = noEsimSupport
    ? null
    : {
        key: "esim",
        label: "일본 eSIM",
        total: TELECOM_RATES.esimDailyPerPerson * days * people,
        perPerson: TELECOM_RATES.esimDailyPerPerson * days,
        link: AFFILIATE_LINKS.esimGlobal,
      };
  const wifiTotal = TELECOM_RATES.pocketWifiDailyTotal * days;
  const wifi: TelecomOption = {
    key: "wifi",
    label: "포켓 와이파이",
    total: wifiTotal,
    perPerson: perPerson(wifiTotal),
    link: AFFILIATE_LINKS.pocketWifi,
  };

  // 동률이면 앞쪽(eSIM → 포켓 와이파이 → 로밍)을 우선
  const candidates = [esim, wifi, roaming].filter((o): o is TelecomOption => o !== null);
  const best = candidates.reduce((acc, o) => (o.total < acc.total ? o : acc));

  const transitPerPerson = city.transitDailyPerPerson * days;
  const car = getRentalCarClass(people);
  const carTotal = city.rentalCarDaily[car.key] * days;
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
    transport: { transitPerPerson, car, carTotal, rentalPerPerson },
    perPerson: { withTransit, withRental, lowest: Math.min(withTransit, withRental) },
  };
}
