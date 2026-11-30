"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";

interface Props {
  label: string;
  value: number;
  valueText: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
}

export default function Stepper({ label, value, valueText, min, max, onChange, decreaseLabel, increaseLabel }: Props) {
  const labelId = useId();
  const buttonClass =
    "grid size-10 shrink-0 place-items-center rounded-full text-ink transition hover:bg-surface-alt disabled:cursor-not-allowed disabled:text-ink-muted disabled:opacity-50 disabled:hover:bg-transparent";

  return (
    <div>
      <span id={labelId} className="text-sm font-semibold text-ink-sub">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={labelId}
        className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-line bg-white px-1.5 py-1.5"
      >
        <button
          type="button"
          className={buttonClass}
          aria-label={decreaseLabel}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus className="size-5" aria-hidden />
        </button>
        <output aria-live="polite" className="text-center text-base font-bold tabular-nums text-ink">
          {valueText}
        </output>
        <button
          type="button"
          className={buttonClass}
          aria-label={increaseLabel}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <Plus className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
