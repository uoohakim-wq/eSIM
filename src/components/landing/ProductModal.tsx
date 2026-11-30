"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, X } from "lucide-react";
import { TRIP_LIMITS } from "@/data/japanData";
import { INHOUSE_LINKS } from "@/data/siteContent";
import { PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { formatWon } from "@/lib/format";
import IncludeFlags from "@/components/products/IncludeFlags";
import Stepper from "@/components/ui/Stepper";
import TrackedLink from "@/components/ui/TrackedLink";

interface Props {
  product: InhouseProduct | null;
  people: number;
  onPeopleChange: (people: number) => void;
  onClose: () => void;
}

// 네이티브 <dialog>: 포커스 가두기·Esc 닫기·배경 비활성화를 브라우저가 처리
export default function ProductModal({ product, people, onPeopleChange, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product && !dialog.open) dialog.showModal();
    if (!product && dialog.open) dialog.close();
  }, [product]);

  const total = product ? product.pricePerPerson * people : 0;
  const marketTotal = product?.marketPricePerPerson != null ? product.marketPricePerPerson * people : null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose(); // 배경 클릭 시 닫기
      }}
      aria-labelledby="product-modal-title"
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-3xl bg-white p-0 text-ink shadow-xl shadow-black/10 backdrop:bg-black/50"
    >
      {product && (
        <div className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-brand-deep">
                {product.cityLabel} · {product.nights}박 {product.days}일
              </p>
              <h2 id="product-modal-title" className="mt-1 text-2xl font-black tracking-tight">
                {product.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="grid size-10 shrink-0 place-items-center rounded-full text-ink-sub hover:bg-surface-alt hover:text-ink"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-tint-ink">
                {tag}
              </li>
            ))}
          </ul>

          <h3 className="mt-6 text-sm font-bold">포함 내역</h3>
          <div className="mt-2">
            <IncludeFlags includes={product.includes} />
          </div>

          <ul className="mt-5 list-disc space-y-1 pl-5 text-sm text-ink-sub">
            {product.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-1.5 text-sm text-ink-sub">
            <CalendarDays className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <span className="font-semibold text-ink">출발</span> {product.departure}
            </span>
          </p>

          <Link
            href={`/products/${product.id}?people=${people}`}
            className="mt-4 inline-flex items-center gap-1 rounded-full py-1 text-sm font-bold text-brand-deep underline underline-offset-4 hover:text-ink"
          >
            일차별 일정·포함 사항 자세히 보기
            <ArrowRight className="size-4" aria-hidden />
          </Link>

          <div className="mt-6 rounded-2xl bg-surface-alt p-5">
            <div className="grid items-end gap-4 sm:grid-cols-2">
              <Stepper
                label="인원 (계산기와 연동)"
                value={people}
                valueText={`${people}명`}
                min={TRIP_LIMITS.minPeople}
                max={TRIP_LIMITS.maxPeople}
                onChange={onPeopleChange}
                decreaseLabel="인원 줄이기"
                increaseLabel="인원 늘리기"
              />
              <div className="sm:text-right">
                {marketTotal !== null && (
                  <p className="text-sm tabular-nums text-ink-sub line-through">시중가 총 {formatWon(marketTotal)}</p>
                )}
                <p className="text-sm font-semibold text-ink-sub">
                  1인 {formatWon(product.pricePerPerson)} × {people}명
                </p>
                <p className="text-3xl font-black tracking-tight tabular-nums">총 {formatWon(total)}</p>
              </div>
            </div>
            {marketTotal !== null && marketTotal > total && (
              <p className="mt-4 rounded-full bg-brand-tint px-4 py-2 text-center text-sm font-bold tabular-nums text-brand-tint-ink">
                시중가보다 총 {formatWon(marketTotal - total)} 아낄 수 있어요
              </p>
            )}
            <p className="mt-3 text-xs text-ink-sub">기본가(비수기) 기준이에요. 출발일에 따라 달라져요.</p>
          </div>

          {PRODUCTS_ARE_SAMPLE && (
            <p className="mt-4 text-sm text-ink-sub">※ 샘플 상품입니다. 실제 판매 상품으로 교체 전까지 가격·포함 내역은 예시입니다.</p>
          )}

          <TrackedLink
            href={INHOUSE_LINKS.booking}
            target="_blank"
            rel="noopener noreferrer"
            event="inhouse_click"
            eventParams={{ type: "booking", product_id: product.id, people }}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-hover"
          >
            {people}인 예약 문의하기
            <ArrowRight className="size-5 shrink-0" aria-hidden />
          </TrackedLink>
        </div>
      )}
    </dialog>
  );
}
