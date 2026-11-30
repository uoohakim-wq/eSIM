"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight } from "lucide-react";
import { TRIP_LIMITS } from "@/data/japanData";
import { INHOUSE_LINKS } from "@/data/siteContent";
import { CANCELLATION_NOTICE, PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { formatWon } from "@/lib/format";
import { useScrolledPast } from "@/lib/useScrolledPast";
import Stepper from "@/components/ui/Stepper";
import TrackedLink from "@/components/ui/TrackedLink";
import MobileStickyBar, { STICKY_ACTION_CLASS } from "@/components/landing/MobileStickyBar";

const DEFAULT_PEOPLE = 2;
const noopSubscribe = () => () => {};

// 빠른 보기 모달에서 넘어온 ?people= 값 (범위 밖·누락이면 null)
function readPeopleParam(): number | null {
  const n = Number(new URLSearchParams(window.location.search).get("people"));
  return Number.isInteger(n) && n >= TRIP_LIMITS.minPeople && n <= TRIP_LIMITS.maxPeople ? n : null;
}

// 상세 페이지 가격 카드 + 모바일 하단 고정 예약 문의 바
export default function ProductBookingPanel({ product }: { product: InhouseProduct }) {
  // 정적 페이지라 서버 렌더 시점엔 쿼리를 알 수 없음 → 하이드레이션 후 URL 값 반영 (불일치 경고 없음)
  const urlPeople = useSyncExternalStore(noopSubscribe, readPeopleParam, () => null);
  const [chosenPeople, setChosenPeople] = useState<number | null>(null);
  const people = chosenPeople ?? urlPeople ?? DEFAULT_PEOPLE;

  const cardRef = useRef<HTMLDivElement>(null);
  const stickyVisible = useScrolledPast(cardRef);

  const total = product.pricePerPerson * people;
  const marketTotal = product.marketPricePerPerson * people;
  const bookingLinkProps = {
    href: INHOUSE_LINKS.booking,
    target: "_blank",
    rel: "noopener noreferrer",
    event: "inhouse_click",
  } as const;

  return (
    <>
      <div ref={cardRef} className="overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5">
        <div className="bg-brand-deep p-6 text-white">
          <p className="text-sm font-semibold text-white/90">성인 1인 직계약가</p>
          <p className="mt-1 text-sm tabular-nums text-white/90">
            시중가 <span className="line-through">{formatWon(product.marketPricePerPerson)}</span>
          </p>
          <p className="text-3xl font-black tracking-tight tabular-nums">{formatWon(product.pricePerPerson)}</p>
        </div>

        <div className="space-y-5 p-6">
          <dl className="space-y-2 text-sm">
            <div className="flex flex-wrap justify-between gap-x-3">
              <dt className="text-ink-sub">아동 (만 2~11세) 1인</dt>
              <dd className="font-semibold tabular-nums text-ink">
                {product.childPricePerPerson === null ? "문의 시 안내" : formatWon(product.childPricePerPerson)}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-x-3">
              <dt className="text-ink-sub">1인 예약금</dt>
              <dd className="font-semibold tabular-nums text-ink">{formatWon(product.depositPerPerson)}</dd>
            </div>
          </dl>

          <Stepper
            label="인원 (성인 기준)"
            value={people}
            valueText={`${people}명`}
            min={TRIP_LIMITS.minPeople}
            max={TRIP_LIMITS.maxPeople}
            onChange={setChosenPeople}
            decreaseLabel="인원 줄이기"
            increaseLabel="인원 늘리기"
          />

          <div className="rounded-2xl bg-surface-alt p-4">
            <p className="text-sm font-semibold tabular-nums text-ink-sub">
              1인 {formatWon(product.pricePerPerson)} × {people}명
            </p>
            <p className="text-sm tabular-nums text-ink-muted">
              시중가 총 <span className="line-through">{formatWon(marketTotal)}</span>
            </p>
            <p className="mt-1 text-2xl font-black tracking-tight tabular-nums text-ink">총 {formatWon(total)}</p>
            <p className="mt-3 rounded-full bg-brand-tint px-4 py-2 text-center text-sm font-bold tabular-nums text-brand-tint-ink">
              시중가보다 총 {formatWon(marketTotal - total)} 아낄 수 있어요
            </p>
          </div>

          <TrackedLink
            {...bookingLinkProps}
            eventParams={{ type: "booking", placement: "product_page", product_id: product.id, people }}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-hover"
          >
            {people}인 예약 문의하기
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </TrackedLink>

          <p className="text-xs leading-relaxed text-ink-sub">
            예약금은 일정 확정 후 안내드리며, 이 사이트에서는 결제가 진행되지 않아요. {CANCELLATION_NOTICE}
          </p>
          {PRODUCTS_ARE_SAMPLE && (
            <p className="text-xs text-ink-sub">※ 샘플 상품입니다. 가격·포함 사항은 예시예요.</p>
          )}
        </div>
      </div>

      <MobileStickyBar
        visible={stickyVisible}
        caption={`성인 ${people}명 총액`}
        amount={formatWon(total)}
        action={
          <TrackedLink
            {...bookingLinkProps}
            eventParams={{ type: "booking", placement: "product_sticky_bar", product_id: product.id, people }}
            className={STICKY_ACTION_CLASS}
          >
            예약 문의
            <ArrowRight className="size-4" aria-hidden />
          </TrackedLink>
        }
      />
    </>
  );
}
