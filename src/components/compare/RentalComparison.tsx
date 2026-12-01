"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowRight, Baby, CarFront, ChevronDown, IdCard, KeyRound, ShieldCheck, TrainFront } from "lucide-react";
import { FX_JPY_KRW, RENTAL_RATES, type CityData } from "@/data/japanData";
import { RENTAL_AIRPORTS, getRentalLinks } from "@/lib/rental";
import { addDaysIso, formatDepartureDate } from "@/lib/departures";
import { TRANSIT_PASSES } from "@/data/transitPasses";
import type { TripQuote } from "@/lib/calc";
import { formatNightsDays, formatNumber, formatWon } from "@/lib/format";
import TrackedLink from "@/components/ui/TrackedLink";
import SearchGate, { type SearchPhase } from "@/components/compare/SearchGate";
import { AD_SLOTS } from "@/lib/adsense";
import RollingNumber from "@/components/ui/RollingNumber";

interface Props {
  city: CityData;
  days: number;
  people: number;
  startDate: string | null; // 맨 위 조건의 가는 날 (렌터카 대여일)
  phase: SearchPhase; // 조회 전·조회 중·결과
  onSearch: () => void;
  transport: TripQuote["transport"];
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

// 대중교통·렌터카 1인 금액 카드 (더 싼 쪽 강조)
function TransportCard({
  icon,
  title,
  perPerson,
  detail,
  note,
  action,
  cheaper,
}: {
  icon: ReactNode;
  title: string;
  perPerson: number;
  detail: string;
  note?: string | null;
  action?: ReactNode;
  cheaper: boolean;
}) {
  return (
    <div className={`flex flex-col rounded-2xl border bg-white p-5 ${cheaper ? "border-brand ring-1 ring-brand" : "border-line"}`}>
      <p className="flex flex-wrap items-center gap-2 font-bold text-ink">
        <span aria-hidden className="text-brand-deep">
          {icon}
        </span>
        {title}
        {cheaper && <span className="rounded-full bg-brand-deep px-2 py-0.5 text-[11px] font-bold text-white">더 저렴</span>}
      </p>
      <p className="mt-3 text-2xl font-black text-ink">
        <RollingNumber value={perPerson} />
        <span className="ml-1 text-sm font-semibold text-ink-sub">1인</span>
      </p>
      <p className="mt-1 break-keep text-xs tabular-nums text-ink-sub">{detail}</p>
      {note && <p className="mt-1 break-keep text-xs leading-snug text-ink-sub">※ {note}</p>}
      {action && <div className="mt-auto pt-4">{action}</div>}
    </div>
  );
}

// 현지 이동: 대중교통 vs 렌터카 1인 금액 → 렌터카 실시간 검색 (여행지·일정·인원은 맨 위 조건을 따름)
export default function RentalComparison({ city, days, people, startDate, transport, phase, onSearch }: Props) {
  const airportId = useId();
  const airports = RENTAL_AIRPORTS[city.slug] ?? [];
  const [airportIata, setAirportIata] = useState<string | null>(null);
  const airport = airports.find((a) => a.iata === airportIata) ?? airports[0];
  const { car, rentalDays } = transport;
  const links = airport ? getRentalLinks(city.slug, airport, startDate ?? "", days) : [];
  // 도착일 10:00 대여 → 출국일 10:00 반납
  const pickup = startDate ? formatDepartureDate(startDate) : null;
  const dropoff = startDate ? formatDepartureDate(addDaysIso(startDate, rentalDays)) : null;
  const eventBase = { city: city.slug, days, people, placement: "rental_section", car_class: car.key };
  const transitCheaper = transport.transitPerPerson <= transport.rentalPerPerson;
  const passes = TRANSIT_PASSES[city.slug] ?? [];

  return (
    <section id="rental" aria-labelledby="rental-title" className="-scroll-mt-14 bg-white">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <p className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
          <TrainFront className="size-4" aria-hidden />
          현지 이동비 비교
        </p>
        <h2 id="rental-title" className="mt-2 break-keep text-3xl font-black tracking-tight text-ink sm:text-4xl">
          {city.name} 대중교통 vs 렌터카
        </h2>
        <SearchGate phase={phase} onSearch={onSearch} idleTitle="대중교통·렌터카 비용을 찾아볼까요?" loadingText="대중교통 요금과 렌터카 시세를 계산하고 있어요…" adSlot={AD_SLOTS.rentalSearch}>
          <p className="mt-3 break-keep text-ink-sub">
            {formatNightsDays(days)} · {people}명 기준 1인 금액이에요.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <TransportCard
              icon={<TrainFront className="size-5" />}
              title="대중교통 · 패스"
              perPerson={transport.transitPerPerson}
              cheaper={transitCheaper}
              detail={`공항 왕복 ${formatNumber(transport.transit.airportRoundTripJpy)}엔 + ${city.transit.pass.name} ${transport.transit.passDays}일 ${formatNumber(transport.transit.passJpy)}엔`}
              note={city.transit.note}
              action={
                // 운영사 공식 안내 페이지 (제휴 링크 아님)
                <TrackedLink
                  href={city.transit.pass.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  event="affiliate_click"
                  eventParams={{ ...eventBase, button_type: "transit_pass", is_affiliate: false }}
                  className="inline-flex items-center gap-1 rounded-full text-sm font-bold text-brand-deep underline-offset-4 hover:underline"
                >
                  {city.transit.pass.name} 공식 안내
                  <ArrowRight className="size-4" aria-hidden />
                </TrackedLink>
              }
            />
            <TransportCard
              icon={<CarFront className="size-5" />}
              title={`렌터카 · ${car.label} ${car.seats}인승`}
              perPerson={transport.rentalPerPerson}
              cheaper={!transitCheaper}
              detail={`1대 ${rentalDays}일 ${formatWon(transport.carTotal)} ÷ ${people}명`}
            />
          </div>

          {/* ── 렌터카 실시간 가격 ── */}
          <div className="mt-6 rounded-3xl border border-line bg-surface-alt p-5 sm:p-6">
            <h3 className="flex items-center gap-2 text-lg font-bold text-ink">
              <CarFront className="size-5 text-brand-deep" aria-hidden />
              렌터카 실시간 가격
            </h3>
            {pickup && dropoff && (
              <p className="mt-2 rounded-2xl bg-white px-4 py-3 text-sm text-ink-sub">
                <strong className="font-bold text-ink">
                  {pickup} 10:00 대여 → {dropoff} 10:00 반납
                </strong>
                <span className="block">
                  {rentalDays}일 · {car.label}({car.seats}인승) 추천 · 이 날짜로 검색하세요
                </span>
              </p>
            )}

            <div className="mt-4">
              <div>
                {airports.length > 1 ? (
                  <>
                    <label htmlFor={airportId} className="text-sm font-semibold text-ink-sub">
                      대여 장소
                    </label>
                    <select id={airportId} value={airport?.iata ?? ""} onChange={(e) => setAirportIata(e.target.value)} className={FIELD_CLASS}>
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
            </div>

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
          </div>

          {/* ── 필수 체크: 필요한 사람만 펼쳐 보도록 접어 둠 ── */}
          <details className="group mt-6 rounded-2xl border border-line [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 font-bold text-ink">
              일본 렌터카 예약 전 체크 {CHECKLIST.length}가지
              <ChevronDown className="size-5 shrink-0 text-ink-sub transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
            </summary>
            <ul className="grid gap-3 px-5 pb-5 sm:grid-cols-2">
              {CHECKLIST.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3">
                  <Icon className="mt-0.5 size-5 shrink-0 text-brand-deep" aria-hidden />
                  <div>
                    <p className="font-bold text-ink">{title}</p>
                    <p className="mt-1 break-keep text-sm leading-relaxed text-ink-sub">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </details>

          {/* ── 대중교통·패스 종류: 이름과 쓰임새만 간단히 ── */}
          {passes.length > 0 && (
            <details className="group mt-3 rounded-2xl border border-line [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 font-bold text-ink">
                {city.name} 대중교통 · 패스 종류
                <ChevronDown className="size-5 shrink-0 text-ink-sub transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <dl className="divide-y divide-line-soft px-5 pb-3">
                {passes.map((p) => (
                  <div key={p.name} className="grid gap-0.5 py-3 sm:grid-cols-[16rem_1fr] sm:gap-4">
                    <dt className="break-keep font-bold text-ink">{p.name}</dt>
                    <dd className="break-keep text-sm text-ink-sub">{p.desc}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}

          <p className="mt-6 text-xs leading-relaxed text-ink-sub">
            ※ 대중교통은 운영사 공식 요금, 렌터카는 {RENTAL_RATES.basis} 기준 참고값이에요(엔화는 {FX_JPY_KRW.source} 100엔{" "}
            {FX_JPY_KRW.per100}원, {RENTAL_RATES.checkedAt} 확인).{city.rentalFactor.note && ` ${city.rentalFactor.note}.`} 온라인 예약가는 이보다
            낮은 경우가 많고 성수기에는 올라가요. 실제 가격은 위 실시간 검색에서 확인하세요.
          </p>
        </SearchGate>
      </div>
    </section>
  );
}
