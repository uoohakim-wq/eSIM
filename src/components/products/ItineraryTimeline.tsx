import { BedDouble, Utensils } from "lucide-react";
import type { ItineraryDay } from "@/data/products";

// 일차별 일정: 계산기 내역과 같은 세로 타임라인 언어 사용
export default function ItineraryTimeline({ days }: { days: ItineraryDay[] }) {
  return (
    <ol className="ml-[18px] space-y-7 border-l-2 border-timeline pb-1">
      {days.map((d) => (
        <li key={d.day} className="relative pl-8">
          <span
            aria-hidden
            className="absolute -left-[19px] top-0 grid size-9 place-items-center rounded-full bg-brand-deep text-xs font-bold text-white"
          >
            D{d.day}
          </span>
          <h3 className="break-keep pt-1.5 font-bold text-ink">
            <span className="sr-only">{d.day}일차: </span>
            {d.title}
          </h3>
          <p className="mt-1 break-keep text-sm leading-relaxed text-ink-sub">{d.description}</p>
          <dl className="mt-3 flex flex-wrap gap-2 text-xs">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1.5">
              <dt className="inline-flex items-center gap-1 font-bold text-ink">
                <Utensils className="size-3.5" aria-hidden />
                식사
              </dt>
              <dd className="text-ink-sub">{d.meals}</dd>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1.5">
              <dt className="inline-flex items-center gap-1 font-bold text-ink">
                <BedDouble className="size-3.5" aria-hidden />
                숙박
              </dt>
              <dd className="text-ink-sub">{d.stay === "-" ? "없음 (귀국일)" : d.stay}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
