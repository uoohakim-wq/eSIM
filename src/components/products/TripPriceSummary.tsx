import type { InhouseProduct } from "@/data/products";
import { addDaysIso, formatDepartureDate, priceRange, tripTotal, type Departure } from "@/lib/departures";
import { formatWon } from "@/lib/format";

interface Props {
  product: InhouseProduct;
  departure: Departure | null;
  adults: number;
  kids: number; // 아동 인원 (children은 React 예약 프롭이라 피함)
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
      <dt className={strong ? "font-bold text-ink" : "text-ink-sub"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-xl font-black text-ink" : "font-semibold text-ink"}`}>{value}</dd>
    </div>
  );
}

// 선택한 출발일·인원 기준 요금 구성 (기본가 + 추가 요금 → 인원별 합계 → 예약금·잔금)
export default function TripPriceSummary({ product, departure, adults, kids }: Props) {
  if (!departure) {
    const range = priceRange(product);
    return (
      <div className="rounded-2xl bg-surface-alt p-4 text-sm">
        <p className="font-semibold text-ink">출발일을 고르면 정확한 금액이 나와요</p>
        <p className="mt-1 tabular-nums text-ink-sub">
          성인 1인 {formatWon(range.min)} ~ {formatWon(range.max)} (출발일에 따라)
        </p>
      </div>
    );
  }

  const t = tripTotal(product, departure, adults, kids);
  const returnDate = addDaysIso(departure.date, product.days - 1);

  return (
    <div className="space-y-4 rounded-2xl bg-surface-alt p-4 text-sm">
      <dl className="space-y-1.5">
        <Row label="출발" value={formatDepartureDate(departure.date)} />
        <Row label="귀국" value={formatDepartureDate(returnDate)} />
      </dl>

      <div className="border-t border-line pt-3">
        <p className="text-xs font-semibold text-ink-sub">성인 1인 요금 구성</p>
        <dl className="mt-1.5 space-y-1.5">
          <Row label="기본가 (평일·비수기)" value={formatWon(product.pricePerPerson)} />
          {departure.surcharges.map((s) => (
            <Row key={s.label} label={`+ ${s.label}`} value={`+${formatWon(s.amount)}`} />
          ))}
          <Row label="성인 1인" value={formatWon(departure.adultPrice)} />
        </dl>
      </div>

      <dl className="space-y-1.5 border-t border-line pt-3">
        <Row label={`성인 ${adults}명`} value={formatWon(t.adultsTotal)} />
        {kids > 0 && (
          <Row
            label={`아동 ${kids}명`}
            value={t.childPriceUnknown ? "문의 시 안내" : formatWon(t.childrenTotal)}
          />
        )}
        <Row label={t.childPriceUnknown ? "총액 (아동 제외)" : "총액"} value={formatWon(t.total)} strong />
        <Row label={`예약금 (${adults + kids}명)`} value={formatWon(t.deposit)} />
        <Row label="잔금" value={formatWon(t.balance)} />
      </dl>
    </div>
  );
}
