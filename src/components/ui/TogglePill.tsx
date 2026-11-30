"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";

interface Props {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
}

// 선택 상태를 색 + 체크 아이콘 + aria-pressed로 함께 전달 (색상만으로 상태 표시 금지)
export default function TogglePill({ pressed, onToggle, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition ${
        pressed
          ? "border-brand bg-brand font-bold text-white hover:bg-brand-hover"
          : "border-line bg-white font-semibold text-ink-sub hover:border-brand hover:text-ink"
      }`}
    >
      {pressed && <Check className="size-4" aria-hidden />}
      {children}
    </button>
  );
}
