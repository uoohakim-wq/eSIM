"use client";

import { useId, useState } from "react";
import { ArrowRight, Baby, CarFront, IdCard, KeyRound, ShieldCheck } from "lucide-react";
import { FX_JPY_KRW, RENTAL_CAR_CLASSES, RENTAL_RATES, TRIP_LIMITS, getRentalCarClass, type CityData } from "@/data/japanData";
import { RENTAL_AIRPORTS, getRentalLinks, rentalDaysForTrip, skyscannerEnabled } from "@/lib/rental";
import { formatNightsDays, roundTo10 } from "@/lib/format";
import { rentalDailyKrw } from "@/lib/transit";
import Stepper from "@/components/ui/Stepper";
import TrackedLink from "@/components/ui/TrackedLink";
import RollingNumber from "@/components/ui/RollingNumber";

interface Props {
  city: CityData;
  days: number;
  people: number;
  onDaysChange: (days: number) => void;
  onPeopleChange: (people: number) => void;
}

// 일본 렌터카 필수 체크 (사실 정보만)
const CHECKLIST = [
  { icon: IdCard, title: "국제운전면허증", body: "한국 운전면허증만으로는 운전할 수 없어요. 출국 전 국제운전면허증을 발급받으세요." },
  { icon: ShieldCheck, title: "면책 보험 · NOC", body: "기본 면책 외에 사고 시 영업 손실 보상(NOC)까지 보장되는 옵션인지 확인하세요." },
  { icon: Baby, title: "어린이 카시트", body: "6세 미만 어린이는 카시트 착용이 의무예요. 예약 시 함께 신청하세요." },
  { icon: KeyRound, title: "ETC 카드", body: "고속도로를 탄다면 ETC 카드를 빌리면 톨게이트를 정차 없이 통과할 수 있어요." },
];

const FIELD_CLASS =
  "mt-2 w-full rounded-2xl border border-line bg-white px-4 py-3 text-base font-bold text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand";

export default function RentalComparison({ city, days, people, onDaysChange, onPeopleChange }: Props) {
  const dateId = useId();
  const airportId = useId();
  const airports = RENTAL_AIRPORTS[city.slug] ?? [];
  const [airportIata, setAirportIata] = useState<string | null>(null);
  const [pickupDate, setPickupDate] = useState("");
  const airport = airports.find((a) => a.iata === airportIata) ?? airports[0];
  const car = getRentalCarClass(people);
  const rentalDays = rentalDaysForTrip(days);
  const showDate = skyscannerEnabled(); // 날짜를 미리 채울 수 있는 제휴사가 있을 때만 입력 노출
  const links = airport ? getRentalLinks(city.slug, airport, pickupDate, days) : [];
  const eventBase = { city: city.slug, days, people, placement: "rental_section", car_class: car.key };

  return (
    <section id="rental" aria-labelledby="rental-title" className="-scroll-mt-14 bg-white">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
          <CarFront className="size-4" aria-hidden />
          일본 렌터카 가격 비교
        </p>
        <h2 id="rental-title" className="mt-2 break-keep text-3xl font-black tracking-tight text-ink sm:text-4xl">
          {city.name} 렌터카, 실시간 가격은 공식 검색으로
        </h2>
        <p className="mt-3 break-keep text-ink-sub">
          렌터카는 날짜·재고마다 가격이 달라 고정 가격표로는 정확할 수 없어요. 아래 비교 사이트에서 날짜를 넣으면 예약 가능한
          실제 가격을 바로 볼 수 있어요.
        </p>

        {/* ── 검색 조건 ── */}
        <div className="mt-8 rounded-3xl border border-line bg-surface-alt p-5 sm:p-6">
          <div className={`grid gap-4 ${showDate ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
            <div>
              {airports.length > 1 ? (
                <>
                  <label htmlFor={airportId} className="text-sm font-semibold text-ink-sub">
                    대여 장소
                  </label>
                  <select
                    id={airportId}
                    value={airport?.iata ?? ""}
                    onChange={(e) => setAirportIata(e.target.value)}
                    className={FIELD_CLASS}
                  >
                    {airports.map((a) => (
                      <option key={a.iata} value={a.iata}>
                        {a.label} ({a.iata})
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-ink-sub">대여 장소</p>
                  <p className="mt-2 rounded-2xl border border-line bg-white px-4 py-3 text-base font-bold text-ink">
                    {airport ? `${airport.label} (${airport.iata})` : city.airport}
                  </p>
                </>
              )}
            </div>
            {showDate && (
              <div>
                <label htmlFor={dateId} className="text-sm font-semibold text-ink-sub">
                  대여일
                </label>
                <input
                  id={dateId}
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={FIELD_CLASS}
                />
              </div>
            )}
            <Stepper
              label="여행 일정"
              value={days}
              valueText={formatNightsDays(days)}
              min={TRIP_LIMITS.minDays}
              max={TRIP_LIMITS.maxDays}
              onChange={onDaysChange}
              decreaseLabel="일정 줄이기"
              increaseLabel="일정 늘리기"
            />
            <Stepper
              label="인원"
              value={people}
              valueText={`${people}명`}
              min={TRIP_LIMITS.minPeople}
              max={TRIP_LIMITS.maxPeople}
              onChange={onPeopleChange}
              decreaseLabel="인원 줄이기"
              increaseLabel="인원 늘리기"
            />
          </div>
          <p className="mt-4 break-keep text-sm text-ink-sub">
            {people}명이면 <strong className="font-bold text-ink">{car.label}({car.seats}인승)</strong> 1대, 도착일 대여 →
            출국일 반납 기준 <strong className="font-bold text-ink">{rentalDays}일</strong> 대여를 추천해요.
          </p>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {links.map((link) => (
              <li key={link.partner}>
                <TrackedLink
                  href={link.href}
                  target="_blank"
                  rel={link.isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
                  event="affiliate_click"
                  eventParams={{
                    ...eventBase,
                    button_type: "rental_car",
                    provider: link.partner,
                    airport: airport?.iata ?? "",
                    is_affiliate: link.isAffiliate,
                    date_prefilled: link.datePrefilled,
                  }}
                  className="flex h-full items-center justify-between gap-3 rounded-2xl bg-brand px-5 py-4 font-bold text-white transition hover:bg-brand-hover"
                >
                  <span>
                    <span className="block text-base">{link.name}에서 실시간 가격 보기</span>
                    <span className="block text-xs font-semibold text-white/90">{link.note}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0" aria-hidden />
                </TrackedLink>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-ink-sub">
            {showDate
              ? pickupDate
                ? "Skyscanner는 대여일·반납일이 미리 채워져요. 다른 사이트는 이동 후 날짜를 선택하세요."
                : "대여일을 넣으면 Skyscanner 검색에 날짜가 미리 채워져요."
              : "이동한 사이트에서 대여·반납 날짜를 선택하면 실제 가격이 나와요."}
          </p>
        </div>

        {/* ── 공식 정가 참고 ── */}
        <h3 className="mt-10 text-lg font-bold text-ink">
          {city.name} 렌터카 정가 참고 · {formatNightsDays(days)}
        </h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {RENTAL_CAR_CLASSES.map((c, i) => {
            const total = rentalDailyKrw(city, c.key) * rentalDays;
            const recommended = c.key === car.key;
            return (
              <li
                key={c.key}
                className={`animate-rise-in rounded-2xl border p-4 ${recommended ? "border-brand ring-1 ring-brand" : "border-line"}`}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
                  {c.label} {c.seats}인승
                  {recommended && (
                    <span className="rounded-full bg-brand-deep px-2 py-0.5 text-xs font-bold text-white">
                      {people}명 추천
                    </span>
                  )}
                </p>
                <p className="mt-2 text-xl font-black text-ink">
                  <RollingNumber value={total} />
                </p>
                <p className="text-xs tabular-nums text-ink-sub">
                  1대 {rentalDays}일 · {people}명이면 1인 <RollingNumber value={roundTo10(total / people)} />
                </p>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs leading-relaxed text-ink-sub">
          ※ {RENTAL_RATES.basis} 기준(도착일 대여 → 출국일 반납, 엔화는 {FX_JPY_KRW.source} 100엔 {FX_JPY_KRW.per100}원,{" "}
          {RENTAL_RATES.checkedAt} 확인)이에요.{city.rentalFactor.note && ` ${city.rentalFactor.note}.`} 온라인 예약가는 이보다
          낮은 경우가 많고, 성수기는 1.1~1.2배, 홋카이도·오키나와 여름은 1.3~1.4배까지 올라요. 실제 가격은 위 실시간 검색에서
          확인하세요.
        </p>

        {/* ── 필수 체크 ── */}
        <h3 className="mt-10 text-lg font-bold text-ink">일본 렌터카 예약 전 체크</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {CHECKLIST.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-3 rounded-2xl border border-line p-4">
              <Icon className="mt-0.5 size-5 shrink-0 text-brand-deep" aria-hidden />
              <div>
                <p className="font-bold text-ink">{title}</p>
                <p className="mt-1 break-keep text-sm leading-relaxed text-ink-sub">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
