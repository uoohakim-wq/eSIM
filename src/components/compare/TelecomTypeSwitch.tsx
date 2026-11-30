import { TELECOM_TYPES, type TelecomType } from "@/lib/calc";
import TogglePill from "@/components/ui/TogglePill";

// 통신 수단 전환 (계산기와 비교 목록이 같은 값을 공유)
export default function TelecomTypeSwitch({ value, onChange }: { value: TelecomType; onChange: (t: TelecomType) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink-sub">통신 수단</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {TELECOM_TYPES.map((t) => (
          <TogglePill key={t.key} pressed={value === t.key} onToggle={() => onChange(t.key)}>
            {t.label}
          </TogglePill>
        ))}
      </div>
    </fieldset>
  );
}
