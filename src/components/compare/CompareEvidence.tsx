import { ArrowRight } from "lucide-react";
import type { RankedTelecom } from "@/lib/calc";
import { formatWon } from "@/lib/format";
import RollingNumber from "@/components/ui/RollingNumber";
import TrackedLink from "@/components/ui/TrackedLink";

const TOP_N = 3;

interface Props {
  runKey: string; // 조건이 바뀌면 값이 바뀜 → 진행 바·판매처 체크 모션 재생
  ranked: RankedTelecom[];
  comparedPlans: number;
  providers: string[]; // 비교한 판매처·수단 (칩 표시)
  seeAllLabel: string;
  onSeeAll: () => void;
  eventBase: Record<string, string | number>; // 구매 클릭 추적용 (도시·일정·인원)
}

// "여러 안을 비교했더니 이게 제일 싸다"를 바로 납득할 수 있게: 비교 대상 + 1인 가격순 TOP 3 + 차액
export default function CompareEvidence({ runKey, ranked, comparedPlans, providers, seeAllLabel, onSeeAll, eventBase }: Props) {
  const sources = providers;
  const top = ranked.slice(0, TOP_N);
  const best = top[0];
  const rest = ranked.length - top.length;
  const roaming = ranked.find((r) => r.kind === "roaming");
  const roamingInTop = top.some((r) => r.kind === "roaming");

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-white">
      {/* 조건이 바뀔 때마다 다시 재생되는 부분 (key 교체) */}
      <div key={runKey}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden">
          <div className="h-full w-full animate-scan bg-linear-to-r from-transparent via-brand to-transparent" />
        </div>
        <div className="px-4 pt-4">
          <p className="grid text-xs font-semibold text-ink-sub">
            <span aria-hidden className="animate-status-out [grid-area:1/1]">
              {sources.length}곳 · 요금제 {comparedPlans}개 비교 중…
            </span>
            <span className="animate-status-in [grid-area:1/1]">
              {sources.length}곳 · 요금제 {comparedPlans}개 비교 완료 · 1인 가격순
            </span>
          </p>
          <ul className="mt-2 flex flex-wrap gap-1" aria-label="비교한 판매처·수단">
            {sources.map((s, i) => (
              <li
                key={s}
                className="animate-chip-hit rounded-full bg-surface-alt px-2 py-0.5 text-[11px] font-semibold text-ink-sub"
                style={{ animationDelay: `${0.1 + i * 0.07}s` }}
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 결과: 행은 같은 요금제끼리 유지 → 가격이 바뀌면 숫자가 굴러감 */}
      <ol className="mt-3 space-y-1.5 px-2">
        {top.map((r, i) => (
          <li
            key={r.id}
            className={`flex animate-rise-in items-center gap-3 rounded-xl px-2.5 py-2 ${i === 0 ? "bg-brand-tint" : ""}`}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <span
              className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                i === 0 ? "bg-brand-deep text-white" : "bg-surface-alt text-ink-sub"
              }`}
            >
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block break-keep text-sm font-bold text-ink">{r.title}</span>
              <span className="block break-keep text-xs text-ink-sub">{r.detail}</span>
            </span>
            <span className="shrink-0 text-right">
              <RollingNumber value={r.perPerson} className="text-sm font-black text-ink" />
              <span className={`block text-[11px] font-bold ${i === 0 ? "text-brand-tint-ink" : "text-ink-sub"}`}>
                {i === 0 ? "최저가" : `+${formatWon(r.perPerson - best.perPerson)}`}
              </span>
            </span>
            {/* 판매처 상품 페이지로 바로 이동 (로밍은 비교 기준이라 버튼 없음 → 자리만 맞춤) */}
            {r.link ? (
              <TrackedLink
                hoverTitle={`${r.title} ${r.detail}`}
                href={r.link}
                target="_blank"
                rel={r.isAffiliate ? "noopener noreferrer nofollow sponsored" : "noopener noreferrer nofollow"}
                event="affiliate_click"
                eventParams={{ ...eventBase, placement: "calculator_top3", button_type: r.kind, provider: r.title, plan_id: r.id, rank: i + 1, is_affiliate: r.isAffiliate }}
                aria-label={`${r.title} ${r.detail} 구매하러 가기 (새 창)`}
                className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  i === 0 ? "bg-brand text-white hover:bg-brand-hover" : "border border-brand text-brand-deep hover:bg-brand-tint"
                }`}
              >
                구매
                <ArrowRight className="size-3.5" aria-hidden />
              </TrackedLink>
            ) : (
              <span className="w-[3.75rem] shrink-0 text-center text-[11px] font-semibold text-ink-sub">비교 기준</span>
            )}
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line-soft px-4 py-3 text-xs text-ink-sub">
        <span>
          {rest > 0 && `그 외 ${rest}개`}
          {roaming && !roamingInTop && ` · 통신사 로밍 최저 ${formatWon(roaming.perPerson)}`}
        </span>
        {(
          <button
            type="button"
            onClick={onSeeAll}
            className="inline-flex items-center gap-1 rounded-full font-bold text-brand-deep underline-offset-4 hover:underline"
          >
            {seeAllLabel}
            <ArrowRight className="size-3.5" aria-hidden />
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {best && `비교 결과 최저가는 ${best.title} ${best.detail}, 1인 ${formatWon(best.perPerson)}`}
      </p>
    </div>
  );
}
