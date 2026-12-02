// ── 렌터카 제휴사 연결 ────────────────────────────────────────────────────
// 실시간 가격은 제휴사 공식 검색 화면에서 확인 (크롤링 없음).
// 페이지 안에 가격을 직접 띄우는 공식 위젯은 없음 → 가격 API(Skyscanner 등)는 트래픽 요건 충족 후 검토.

export type RentalPartnerKey = "skyscanner" | "discovercars" | "klook" | "tripcom";

export interface RentalAirport {
  iata: string;
  label: string;
  discoverCarsPath: string; // 공개 지점 페이지 (응답 200 확인: 2026-11-30)
  tripComPath: string | null; // 확인된 지점 페이지만
}

export const RENTAL_AIRPORTS: Record<string, RentalAirport[]> = {
  tokyo: [
    { iata: "HND", label: "하네다 공항", discoverCarsPath: "/japan/tokyo/hnd", tripComPath: null },
    { iata: "NRT", label: "나리타 공항", discoverCarsPath: "/japan/tokyo/nrt", tripComPath: null },
  ],
  osaka: [{ iata: "KIX", label: "간사이 공항", discoverCarsPath: "/japan/osaka/kix", tripComPath: null }],
  fukuoka: [{ iata: "FUK", label: "후쿠오카 공항", discoverCarsPath: "/japan/fukuoka/fuk", tripComPath: null }],
  okinawa: [
    {
      iata: "OKA",
      label: "나하 공항",
      discoverCarsPath: "/japan/naha/oka",
      tripComPath: "/carhire/to-japan-78/okinawa-207/naha-airport-oka/",
    },
  ],
  sapporo: [{ iata: "CTS", label: "신치토세 공항", discoverCarsPath: "/japan/chitose/cts", tripComPath: null }],
};

// ── 제휴 설정: 가입·승인 후 값 입력 ───────────────────────────────────────
export const RENTAL_AFFILIATE = {
  // Skyscanner(Impact) mediaPartnerId. 비어 있으면 Skyscanner 연결 숨김.
  // 입력 전 Impact 계약에 렌터카(Car Hire) 수수료가 포함되는지 확인 필요.
  skyscannerMediaPartnerId: "",
  // DiscoverCars 제휴 ID (대시보드 제휴 링크 https://www.discovercars.com/?a_aid=… 의 값)
  // 지점 페이지 주소 뒤에 a_aid를 붙여 한국어·원화·공항 페이지로 바로 연결
  discoverCarsAid: "uoohakim",
  // 특정 지점만 대시보드 Landing Page Generator 링크로 덮어쓸 때 (키: "도시:IATA", 예: "okinawa:OKA")
  discoverCars: {} as Partial<Record<string, string>>,
  // Trip.com 제휴 값 (대시보드 링크가 넘겨주는 Allianceid·SID). 공항·날짜를 넣어 검색 주소를 직접 만듦
  tripCom: { allianceId: "11571211", sid: "337444192", sub3: "D21752530" },
  // Klook 제휴 단축 링크 (도시 렌터카 페이지, 한국어·원화) — 키: 도시 slug
  klook: {
    tokyo: "https://affiliate.klook.com/sl/zCK6WIl",
    osaka: "https://affiliate.klook.com/sl/1RwaQND",
    fukuoka: "https://affiliate.klook.com/sl/GCsaLv4",
    okinawa: "https://affiliate.klook.com/sl/LZqf09j",
    sapporo: "https://affiliate.klook.com/sl/1Z8MVU6",
  } as Partial<Record<string, string>>,
};

export interface RentalLink {
  partner: RentalPartnerKey;
  name: string;
  note: string;
  href: string;
  isAffiliate: boolean;
  datePrefilled: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");

// "YYYY-MM-DD" + n일 (시간대 영향 없이 날짜만 계산)
function addDays(isoDate: string, n: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

// 도착일 10:00 대여 → 출국일 10:00 반납 기준 (판매처 화면에서 시간 변경 가능)
export const rentalDaysForTrip = (tripDays: number) => Math.max(1, tripDays - 1);

import { RENTAL_COMPANIES, type RentalCompany, type RentalTariff } from "@/data/rentalCompanies";
import type { RentalCarClassKey } from "@/data/japanData";
import { jpyToKrw } from "@/lib/transit";

// Skyscanner 렌터카 리퍼럴 딥링크 (developers.skyscanner.net/docs/referrals/cars-parameters)
// 필수: pickupPlace(IATA), pickupTime, dropoffTime("YYYY-MM-DDTHH:MM") / ko-KR·KR·KRW 값은 Localisation 문서로 재확인 권장
function skyscannerUrl(iata: string, pickupDate: string, tripDays: number, mediaPartnerId: string): string {
  const params = new URLSearchParams({
    pickupPlace: iata,
    dropoffPlace: iata,
    pickupTime: `${pickupDate}T10:00`,
    dropoffTime: `${addDays(pickupDate, rentalDaysForTrip(tripDays))}T10:00`,
    locale: "ko-KR",
    market: "KR",
    currency: "KRW",
    mediaPartnerId,
  });
  return `https://skyscanner.net/g/referrals/v1/cars/day-view/?${params.toString()}`;
}

// DiscoverCars 한국어 페이지(/ko) + 원화 표시. ?currency= 파라미터로 통화 지정 가능 확인(2026-11-30)
// 한국 IP는 원래 KRW 자동 선택이지만 해외·VPN 접속도 원화로 보이도록 명시
const discoverCarsUrl = (path: string) => {
  const params = new URLSearchParams({ currency: "KRW" });
  if (RENTAL_AFFILIATE.discoverCarsAid) params.set("a_aid", RENTAL_AFFILIATE.discoverCarsAid);
  return `https://www.discovercars.com/ko${path}?${params.toString()}`;
};

// Trip.com 렌터카 검색 주소 (날짜 형식: "YYYY/MM/DD HH:mm", 확인 2026-12-02)
function tripComUrl(iata: string, pickupDate: string | null, tripDays: number): string {
  const params = new URLSearchParams({ pcode: iata, rcode: iata });
  if (pickupDate) {
    const slash = (iso: string) => iso.replace(/-/g, "/");
    params.set("ptime", `${slash(pickupDate)} 10:00`);
    params.set("rtime", `${slash(addDays(pickupDate, rentalDaysForTrip(tripDays)))} 10:00`);
  }
  const { allianceId, sid, sub3 } = RENTAL_AFFILIATE.tripCom;
  params.set("Allianceid", allianceId);
  params.set("SID", sid);
  params.set("trip_sub1", iata);
  params.set("trip_sub3", sub3);
  params.set("curr", "KRW");
  params.set("locale", "ko-KR");
  // 공백은 %20으로 (확인한 형식과 동일하게)
  return `https://kr.trip.com/carhire/online/list/?${params.toString().replace(/\+/g, "%20")}`;
}

export const skyscannerEnabled = () => RENTAL_AFFILIATE.skyscannerMediaPartnerId !== "";

export function getRentalLinks(citySlug: string, airport: RentalAirport, pickupDate: string, tripDays: number): RentalLink[] {
  const key = `${citySlug}:${airport.iata}`;
  const links: RentalLink[] = [];

  if (skyscannerEnabled() && isValidDate(pickupDate)) {
    links.push({
      partner: "skyscanner",
      name: "Skyscanner",
      note: "여러 렌터카 업체 가격을 날짜까지 채워 비교",
      href: skyscannerUrl(airport.iata, pickupDate, tripDays, RENTAL_AFFILIATE.skyscannerMediaPartnerId),
      isAffiliate: true,
      datePrefilled: true,
    });
  }

  const discoverCarsAffiliate = RENTAL_AFFILIATE.discoverCars[key];
  links.push({
    partner: "discovercars",
    name: "DiscoverCars",
    note: "닛폰렌터카 등 현지 업체 가격 비교",
    href: discoverCarsAffiliate ?? discoverCarsUrl(airport.discoverCarsPath),
    isAffiliate: Boolean(discoverCarsAffiliate || RENTAL_AFFILIATE.discoverCarsAid),
    datePrefilled: false,
  });

  // Klook: 도시 단위 페이지 (토요타·닛폰·오릭스·타임즈 등 일본 대형사를 한국어로 예약)
  const klookLink = RENTAL_AFFILIATE.klook[citySlug];
  if (klookLink) {
    links.push({
      partner: "klook",
      name: "Klook",
      note: "토요타·닛폰·오릭스·타임즈 등 한국어 예약",
      href: klookLink,
      isAffiliate: true,
      datePrefilled: false,
    });
  }

  // Trip.com: 공항 단위 제휴 링크가 있는 공항만 (없으면 확인된 공식 지점 페이지가 있을 때만)
  // Trip.com: 모든 공항, 고른 날짜(도착일 10:00 대여 → 출국일 10:00 반납)를 채운 한국어·원화 검색
  const tripDates = isValidDate(pickupDate);
  links.push({
    partner: "tripcom",
    name: "Trip.com",
    note: tripDates ? "고른 날짜로 바로 검색 · 일본 업체 포함" : "타임즈·오릭스·닛산 등 일본 업체 포함",
    href: tripComUrl(airport.iata, tripDates ? pickupDate : null, tripDays),
    isAffiliate: true,
    datePrefilled: tripDates,
  });

  return links;
}

// ── 회사별 공식 요금 비교 (통상기 정가) ─────────────────────────────────────
// 합계 = 처음 24시간 + (대여일 - 1) × 추가 24시간 + 면책보상 × 대여일 (요금에 포함된 회사는 더하지 않음)
export interface CompanyOffer {
  company: RentalCompany;
  tariff: RentalTariff;
  first24h: number;
  extraDay: number;
  baseJpy: number;
  cdwJpy: number;
  totalJpy: number;
  totalKrw: number;
  link: string; // 해당 공항 영업소(한국어) 또는 한국어 사이트
}

export function companyOffers(citySlug: string, classKey: RentalCarClassKey, rentalDays: number, airportIata?: string): CompanyOffer[] {
  const offers: CompanyOffer[] = [];
  for (const company of RENTAL_COMPANIES) {
    const tariff = company.tariffs[classKey];
    if (!tariff) continue;
    // 도쿄: 도쿄 전용 요금이 있으면 그 값, 확인 못 했으면(null) 제외
    if (citySlug === "tokyo" && tariff.tokyo === null) continue;
    const rate = citySlug === "tokyo" && tariff.tokyo ? tariff.tokyo : tariff;
    const baseJpy = rate.first24h + Math.max(0, rentalDays - 1) * rate.extraDay;
    const cdwJpy = tariff.cdwIncluded ? 0 : tariff.cdwPerDay * rentalDays;
    const totalJpy = baseJpy + cdwJpy;
    offers.push({
      company,
      tariff,
      first24h: rate.first24h,
      extraDay: rate.extraDay,
      baseJpy,
      cdwJpy,
      totalJpy,
      totalKrw: jpyToKrw(totalJpy),
      link: (airportIata && company.airportPages[airportIata]) || company.koreanSiteUrl,
    });
  }
  return offers.sort((a, b) => a.totalJpy - b.totalJpy);
}
