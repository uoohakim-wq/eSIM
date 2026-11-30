import { Check, Minus } from "lucide-react";
import { INCLUDE_OPTIONS, type IncludeOptions } from "@/data/products";

// 항공·4성급·픽업 포함 여부 요약 (아이콘 + 굵기 + 스크린리더 텍스트로 구분, 색상만으로 전달하지 않음)
export default function IncludeFlags({ includes }: { includes: IncludeOptions }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {INCLUDE_OPTIONS.map((option) => {
        const included = includes[option.key];
        return (
          <li
            key={option.key}
            className={`flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-sm ${
              included ? "border-brand font-bold text-ink" : "border-line text-ink-sub"
            }`}
          >
            {included ? (
              <Check className="size-4 shrink-0 text-brand-deep" aria-hidden />
            ) : (
              <Minus className="size-4 shrink-0" aria-hidden />
            )}
            {option.label}
            <span className="sr-only">{included ? "포함" : "미포함"}</span>
          </li>
        );
      })}
    </ul>
  );
}
