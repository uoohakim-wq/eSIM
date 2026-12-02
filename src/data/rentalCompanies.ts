// ── 일본 대형 렌터카 회사별 공식 요금 (통상기, 세금 포함, 엔) ─────────────────────
// 각 회사 공식 사이트에서 직접 확인한 값만 입력. 확인 못 한 차급·지역은 넣지 않음(표에서 제외).
// 한국 면허(국제운전면허) 고객이 실제로 예약하는 요금을 기준으로:
//  · 토요타·닛폰: 외국 면허 전용 한국어 사이트 요금 (일본 사이트 표준가보다 15~20% 비쌈)
//  · 오릭스·닛산: 한국어 사이트 = 일본 사이트 요금
// 타임즈 카 렌탈: 공식 사이트가 자동 확인을 차단(403)해 요금 미확인 → 제외
// 갱신: 월 1회 공식 요금표 확인 후 checkedAt 변경
import type { RentalCarClassKey } from "@/data/japanData";

export interface RentalTariff {
  className: string; // 회사 차급 코드·대표 차종
  seats: number;
  first24h: number; // 처음 24시간
  extraDay: number; // 이후 24시간마다
  cdwPerDay: number; // 면책보상(CDW) 1일
  cdwIncluded: boolean; // 위 요금에 면책보상이 이미 포함됐는지 (포함이면 따로 더하지 않음)
  // 도쿄 요금: undefined = 표준과 같음, null = 확인 못 함(도쿄 비교에서 제외), 값 = 도쿄 전용 요금
  tokyo?: { first24h: number; extraDay: number } | null;
}

export interface RentalCompany {
  key: string;
  name: string;
  priceUrl: string; // 요금 확인한 공식 페이지
  koreanSiteUrl: string;
  airportPages: Partial<Record<string, string>>; // IATA → 한국어 공항 영업소 페이지 (확인된 것만)
  tariffs: Partial<Record<RentalCarClassKey, RentalTariff>>;
}

export const RENTAL_COMPANIES_CHECKED_AT = "2026-12-01";

export const RENTAL_COMPANIES: RentalCompany[] = [
  {
    key: "orix",
    name: "오릭스 렌터카",
    priceUrl: "https://car.orix.co.jp/price/price_compact.html",
    koreanSiteUrl: "https://car.orix.co.jp/kr/",
    // 영업소가 지정된 예약(날짜 선택) 단계. 날짜는 주소로 넘길 수 없음(일회용 보안값) — 2026-12-02 확인
    airportPages: {
      HND: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=265&return_shops_pk=265",
      NRT: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=1529&return_shops_pk=1529",
      KIX: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=566&return_shops_pk=566",
      FUK: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=1199&return_shops_pk=1199",
      OKA: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=777&return_shops_pk=777",
      CTS: "https://car.orix.co.jp/kr/orderdates/?start_shops_pk=1&return_shops_pk=1",
    },
    tariffs: {
      kei: { className: "KSS (왜건R·데이즈 등)", seats: 4, first24h: 8250, extraDay: 6160, cdwPerDay: 1100, cdwIncluded: false },
      compact: { className: "SA (핏·노트 등)", seats: 5, first24h: 9900, extraDay: 7920, cdwPerDay: 1100, cdwIncluded: false },
      minivan: { className: "WS (프리드·시엔타 7인승)", seats: 7, first24h: 13090, extraDay: 10780, cdwPerDay: 1100, cdwIncluded: false },
    },
  },
  {
    key: "nissan",
    name: "닛산 렌터카",
    priceUrl: "https://nissan-rentacar.com/car/type-list?init_type=A",
    koreanSiteUrl: "https://nissan-rentacar.com/ko",
    airportPages: {
      HND: "https://nissan-rentacar.com/ko/shops/3FCE1",
      NRT: "https://nissan-rentacar.com/ko/shops/3FND1",
      KIX: "https://nissan-rentacar.com/ko/shops/3K3E2",
      FUK: "https://nissan-rentacar.com/ko/shops/3P2C1",
      OKA: "https://nissan-rentacar.com/ko/shops/3P3P3",
      CTS: "https://nissan-rentacar.com/ko/shops/3B4A1",
    },
    // 면책보상: '스탠다드 플랜'(사고 시 자기부담 최대 10만 엔) 요금
    tariffs: {
      kei: { className: "P0 (데이즈)", seats: 4, first24h: 8800, extraDay: 7260, cdwPerDay: 1650, cdwIncluded: false },
      compact: { className: "P2 (마치·노트 등)", seats: 5, first24h: 9790, extraDay: 7700, cdwPerDay: 1650, cdwIncluded: false },
      minivan: { className: "W4 (세레나 8인승)", seats: 8, first24h: 24090, extraDay: 17270, cdwPerDay: 2200, cdwIncluded: false },
    },
  },
  {
    key: "nippon",
    name: "닛폰 렌터카",
    priceUrl: "https://www.nipponrentacar.co.jp/ko/car_price/joyo.html",
    koreanSiteUrl: "https://www.nipponrentacar.co.jp/ko/nrglobal/",
    airportPages: {
      HND: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/512479/?multilang=1",
      NRT: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/560379/?multilang=1",
      KIX: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/340902/?multilang=1",
      FUK: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/010472/?multilang=1",
      OKA: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/020660/?multilang=1",
      CTS: "https://store.nipponrentacar.co.jp/ko/b/nrs/info/810034/?multilang=1",
    },
    // 한국어 사이트 '안심' 코스 요금 (면책보상 미포함, 1,100엔/일 별도)
    tariffs: {
      kei: { className: "N-A (왜건R·N-BOX 등)", seats: 4, first24h: 9790, extraDay: 8360, cdwPerDay: 1100, cdwIncluded: false },
      compact: { className: "N-B (핏·야리스 등)", seats: 5, first24h: 10450, extraDay: 8580, cdwPerDay: 1100, cdwIncluded: false },
      minivan: { className: "Y-L (시엔타 7인승)", seats: 7, first24h: 18920, extraDay: 15070, cdwPerDay: 1100, cdwIncluded: false },
    },
  },
  {
    key: "toyota",
    name: "토요타 렌터카",
    priceUrl: "https://rent.toyota.co.jp/ko/pricelist_minicompact.aspx",
    koreanSiteUrl: "https://rent.toyota.co.jp/ko/",
    // 영업소가 맨 위에 놓인 예약 첫 단계 (날짜는 주소로 넘길 수 없음) — 2026-12-02 확인
    airportPages: {
      HND: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=63601&eShop=046",
      NRT: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=63601&eShop=035",
      KIX: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=65302&eShop=400",
      FUK: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=68101&eShop=013",
      OKA: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=69101&eShop=001",
      CTS: "https://rent.toyota.co.jp/ko/reservation/index01.aspx?shopMode=0&rShop=61201&eShop=002",
    },
    // 경차: C0 클래스가 경차인지 공식 표기가 없어 제외
    tariffs: {
      compact: {
        className: "C1 (야리스·파소 등)",
        seats: 5,
        first24h: 10340,
        extraDay: 8690,
        cdwPerDay: 1100,
        cdwIncluded: false,
        tokyo: { first24h: 11990, extraDay: 10560 }, // 도쿄 23구·나리타공항 영업소 요금
      },
      minivan: {
        className: "W2 (노아·복시 7~8인승)",
        seats: 7,
        first24h: 22990,
        extraDay: 16940,
        cdwPerDay: 1100,
        cdwIncluded: false,
        tokyo: { first24h: 26070, extraDay: 19250 }, // 도쿄 23구·나리타공항 영업소 요금
      },
    },
  },
];
