"use client";

import { useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ClipboardCheck, Info } from "lucide-react";
import { SITE_NAME, SITE_URL, TRIP_LIMITS } from "@/data/japanData";
import { INHOUSE_LINKS, isPlaceholderUrl } from "@/data/siteContent";
import { CANCELLATION_NOTICE, PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { addDaysIso, formatDepartureDate, getDepartures, tripTotal, type Departure } from "@/lib/departures";
import { formatWon } from "@/lib/format";
import { parseIntInRange, useInView, useQueryParam, useTodayIso } from "@/lib/useClientValue";
import Stepper from "@/components/ui/Stepper";
import TrackedLink from "@/components/ui/TrackedLink";
import MobileStickyBar, { STICKY_ACTION_CLASS } from "@/components/landing/MobileStickyBar";
import DepartureCalendar from "@/components/products/DepartureCalendar";
import TripPriceSummary from "@/components/products/TripPriceSummary";
import { MAX_CHILDREN } from "@/components/products/ProductBookingPanel";

const STEPS = ["출발일·인원 선택", "예약 내용 확인", "문의 보내기"];
const CTA_CLASS =
  "flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-hover";
const channelReady = !isPlaceholderUrl(INHOUSE_LINKS.booking);

function buildInquiry(product: InhouseProduct, d: Departure, adults: number, children: number, request: string) {
  const t = tripTotal(product, d, adults, children);
  return [
    `[${SITE_NAME} 예약 문의]`,
    `상품: ${product.title}`,
    `일정: ${formatDepartureDate(d.date)} 출발 → ${formatDepartureDate(addDaysIso(d.date, product.days - 1))} 귀국`,
    `인원: 성인 ${adults}명${children > 0 ? `, 아동 ${children}명` : ""}`,
    `예상 금액: 총 ${formatWon(t.total)}${t.childPriceUnknown ? " (아동 요금 별도 문의)" : ""} · 성인 1인 ${formatWon(d.adultPrice)}`,
    request.trim() ? `요청 사항: ${request.trim()}` : null,
    `상품 링크: ${SITE_URL}/products/${product.id}`,
  ]
    .filter(Boolean)
    .join("\n");
}

// 예약 신청: 사이트에서 결제·개인정보를 받지 않고, 고른 내용을 정리해 문의 채널로 넘김
export default function BookingFlow({ product }: { product: InhouseProduct }) {
  const requestId = useId();
  const departures = useMemo(() => getDepartures(product), [product]);
  const todayIso = useTodayIso();

  // 상세 페이지에서 넘어온 선택값 (?date=&adults=&children=)
  const urlDate = useQueryParam("date");
  const urlAdults = parseIntInRange(useQueryParam("adults"), TRIP_LIMITS.minPeople, TRIP_LIMITS.maxPeople);
  const urlChildren = parseIntInRange(useQueryParam("children"), 0, MAX_CHILDREN);

  const [dateChoice, setDate] = useState<string | null>(null);
  const [adultsChoice, setAdults] = useState<number | null>(null);
  const [childrenChoice, setChildren] = useState<number | null>(null);
  const [request, setRequest] = useState("");
  const [sent, setSent] = useState<"copied" | "manual" | null>(null);

  const adults = adultsChoice ?? urlAdults ?? 2;
  const children = childrenChoice ?? urlChildren ?? 0;
  const candidate = dateChoice ?? urlDate;
  // 지난 날짜·목록 밖 날짜는 선택 안 된 것으로 처리
  const departure =
    departures.find((d) => d.date === candidate && (todayIso === null || d.date >= todayIso)) ?? null;

  const step = !departure ? 1 : sent ? 3 : 2;
  const inquiry = departure ? buildInquiry(product, departure, adults, children, request) : "";

  const summaryRef = useRef<HTMLDivElement>(null);
  const summaryInView = useInView(summaryRef);

  const copyInquiry = () => {
    if (!navigator.clipboard) {
      setSent("manual");
      return;
    }
    navigator.clipboard.writeText(inquiry).then(
      () => setSent("copied"),
      () => setSent("manual"),
    );
  };

  const scrollToSummary = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    summaryRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      {/* 단계 표시 */}
      <ol className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2" aria-label="예약 신청 단계">
        {STEPS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          return (
            <li key={label} aria-current={current ? "step" : undefined} className="flex items-center gap-2">
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                  done ? "bg-brand-deep text-white" : current ? "border-2 border-brand-deep text-brand-deep" : "border-2 border-line text-ink-sub"
                }`}
              >
                {done ? <Check className="size-4" aria-hidden /> : n}
                <span className="sr-only">{done ? " (완료)" : current ? " (현재 단계)" : ""}</span>
              </span>
              <span className={`text-sm ${current ? "font-bold text-ink" : "font-semibold text-ink-sub"}`}>{label}</span>
              {n < STEPS.length && <span aria-hidden className="hidden h-px w-6 bg-line sm:block" />}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-6">
          <section aria-labelledby="pick-date-title" className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 id="pick-date-title" className="text-xl font-black tracking-tight text-ink">
              출발일 선택
            </h2>
            <div className="mt-5">
              <DepartureCalendar
                departures={departures}
                selected={departure?.date ?? null}
                todayIso={todayIso}
                onSelect={(d) => {
                  setDate(d);
                  setSent(null);
                }}
              />
            </div>
          </section>

          <section aria-labelledby="pick-people-title" className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 id="pick-people-title" className="text-xl font-black tracking-tight text-ink">
              인원
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Stepper
                label="성인 (만 12세 이상)"
                value={adults}
                valueText={`${adults}명`}
                min={TRIP_LIMITS.minPeople}
                max={TRIP_LIMITS.maxPeople}
                onChange={(v) => {
                  setAdults(v);
                  setSent(null);
                }}
                decreaseLabel="성인 줄이기"
                increaseLabel="성인 늘리기"
              />
              <Stepper
                label="아동 (만 2~11세)"
                value={children}
                valueText={`${children}명`}
                min={0}
                max={MAX_CHILDREN}
                onChange={(v) => {
                  setChildren(v);
                  setSent(null);
                }}
                decreaseLabel="아동 줄이기"
                increaseLabel="아동 늘리기"
              />
            </div>
            {product.childPricePerPerson === null && (
              <p className="mt-3 text-sm text-ink-sub">이 상품은 아동 요금을 문의 시 안내해요.</p>
            )}
          </section>

          <section aria-labelledby="request-title" className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 id="request-title" className="text-xl font-black tracking-tight text-ink">
              요청 사항 <span className="text-base font-semibold text-ink-sub">(선택)</span>
            </h2>
            <label htmlFor={requestId} className="mt-2 block text-sm text-ink-sub">
              객실 타입, 항공 시간대 등 원하는 조건을 적어 주세요. 이름·연락처는 문의 채널에서 따로 받아요.
            </label>
            <textarea
              id={requestId}
              value={request}
              onChange={(e) => {
                setRequest(e.target.value);
                setSent(null);
              }}
              rows={3}
              maxLength={300}
              className="mt-3 w-full rounded-2xl border border-line bg-white px-4 py-3 text-base text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
            />
          </section>

          <div className="rounded-3xl border border-line bg-white p-6 text-sm leading-relaxed text-ink-sub">
            <p className="flex items-center gap-1.5 font-bold text-ink">
              <Info className="size-4" aria-hidden />
              예약 전 확인하세요
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>이 사이트에서는 결제가 진행되지 않아요. 좌석·객실 확인 후 담당자가 예약금 안내를 드려요.</li>
              <li>여권 유효기간이 충분한지 미리 확인하세요.</li>
              <li>{CANCELLATION_NOTICE}</li>
              {PRODUCTS_ARE_SAMPLE && <li>샘플 상품이라 출발일·가격·포함 사항은 예시예요.</li>}
            </ul>
          </div>
        </div>

        {/* 요약 + 문의 보내기 */}
        <aside ref={summaryRef} aria-label="예약 내용 요약" className="lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5">
            <div className="bg-brand-deep p-6 text-white">
              <p className="text-sm font-semibold text-white/90">예상 총액</p>
              <p className="mt-1 text-3xl font-black tracking-tight tabular-nums">
                {departure ? formatWon(tripTotal(product, departure, adults, children).total) : "출발일을 골라 주세요"}
              </p>
            </div>
            <div className="space-y-5 p-6">
              <TripPriceSummary product={product} departure={departure} adults={adults} kids={children} />

              {departure && (
                <>
                  <div>
                    <p className="text-sm font-semibold text-ink-sub">문의 내용 미리보기</p>
                    <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-surface-alt p-3 font-sans text-xs leading-relaxed text-ink">
                      {inquiry}
                    </pre>
                  </div>
                  {channelReady ? (
                    <TrackedLink
                      href={INHOUSE_LINKS.booking}
                      target="_blank"
                      rel="noopener noreferrer"
                      event="inhouse_click"
                      eventParams={{ type: "booking", placement: "booking_page", product_id: product.id, date: departure.date, adults, children }}
                      onClick={copyInquiry}
                      className={CTA_CLASS}
                    >
                      내용 복사하고 문의 보내기
                      <ArrowRight className="size-5 shrink-0" aria-hidden />
                    </TrackedLink>
                  ) : (
                    // 문의 채널 주소가 아직 없으면 복사만 제공 (자리표시자 링크로 보내지 않음)
                    <button type="button" onClick={copyInquiry} className={CTA_CLASS}>
                      문의 내용 복사하기
                    </button>
                  )}
                  <p role="status" className="text-sm text-ink-sub">
                    {sent === "copied" && (
                      <span className="flex items-start gap-1.5 font-semibold text-brand-deep">
                        <ClipboardCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                        {channelReady
                          ? "문의 내용을 복사했어요. 새로 열린 문의 창에 붙여넣어 보내 주세요."
                          : "문의 내용을 복사했어요. 문의 채널은 준비 중이에요."}
                      </span>
                    )}
                    {sent === "manual" &&
                      "자동 복사가 안 되는 환경이에요. 위 미리보기 내용을 직접 복사해 문의 창에 붙여넣어 주세요."}
                  </p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      <MobileStickyBar
        visible={!summaryInView}
        caption={departure ? `${formatDepartureDate(departure.date)} · ${adults + children}명` : "출발일을 골라 주세요"}
        amount={departure ? formatWon(tripTotal(product, departure, adults, children).total) : "-"}
        action={
          <button type="button" onClick={scrollToSummary} className={STICKY_ACTION_CLASS}>
            {departure ? "예약 내용 보기" : "요약 보기"}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        }
      />
    </>
  );
}
