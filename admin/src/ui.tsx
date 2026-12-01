// 어드민 공통 입력·버튼 부품
import { useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { ApiError } from "./api";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-ink">{title}</h1>
        {description && <p className="mt-1 break-keep text-sm text-ink-sub">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {title && <h2 className="mb-4 text-base font-bold text-ink">{title}</h2>}
      {children}
    </section>
  );
}

type Variant = "primary" | "secondary" | "danger" | "ghost";
const VARIANT: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover",
  secondary: "border border-line bg-white text-ink hover:border-brand",
  danger: "border border-red-300 bg-white text-red-700 hover:bg-red-50",
  ghost: "text-ink-sub hover:bg-surface-alt hover:text-ink",
};

export function Button({ variant = "secondary", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT[variant]} ${className}`}
    />
  );
}

// 되돌리기 어려운 작업: 한 번 더 눌러야 실행 (브라우저 확인 창 대신)
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  disabled,
  variant = "danger",
}: {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
  variant?: Variant;
}) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="inline-flex gap-1">
      <Button
        variant={variant}
        onClick={() => {
          setArmed(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setArmed(false)}>
        취소
      </Button>
    </span>
  ) : (
    <Button variant={variant === "primary" ? "secondary" : variant} disabled={disabled} onClick={() => setArmed(true)}>
      {label}
    </Button>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="mt-1">{children(id)}</div>
      {hint && !error && <p className="mt-1 text-xs text-ink-sub">{hint}</p>}
      {error && <p className="mt-1 text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}

export const INPUT_CLASS =
  "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand aria-invalid:border-red-500";

export function TextInput({
  label,
  value,
  onChange,
  hint,
  error,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string;
  placeholder?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => (
        <input id={id} className={INPUT_CLASS} value={value} placeholder={placeholder} aria-invalid={Boolean(error)} onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  error?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => <textarea id={id} className={INPUT_CLASS} rows={rows} value={value} aria-invalid={Boolean(error)} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

// 숫자 입력: 빈 칸 허용(nullable)이면 null, 아니면 0
export function NumberInput({
  label,
  value,
  onChange,
  nullable = false,
  hint,
  error,
  suffix,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  nullable?: boolean;
  hint?: string;
  error?: string;
  suffix?: string;
}) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(id) => (
        <div className="flex items-center gap-2">
          <input
            id={id}
            className={INPUT_CLASS}
            inputMode="numeric"
            value={value ?? ""}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              const raw = e.target.value.replace(/[^\d]/g, "");
              onChange(raw === "" ? (nullable ? null : 0) : Number(raw));
            }}
          />
          {suffix && <span className="shrink-0 text-sm text-ink-sub">{suffix}</span>}
        </div>
      )}
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
        <input id={id} type="checkbox" className="size-4 accent-brand" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        {label}
      </label>
      {hint && <p className="mt-1 pl-6 text-xs text-ink-sub">{hint}</p>}
    </div>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  hint?: string;
}) {
  return (
    <Field label={label} hint={hint}>
      {(id) => (
        <select id={id} className={INPUT_CLASS} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

// 목록 순서 이동 (위·아래)
export function move<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function OrderButtons({ index, length, onMove, label }: { index: number; length: number; onMove: (delta: -1 | 1) => void; label: string }) {
  return (
    <span className="inline-flex shrink-0">
      <button
        type="button"
        aria-label={`${label} 위로`}
        disabled={index === 0}
        onClick={() => onMove(-1)}
        className="rounded-lg p-1.5 text-ink-sub hover:bg-surface-alt disabled:opacity-30"
      >
        <ArrowUp className="size-4" aria-hidden />
      </button>
      <button
        type="button"
        aria-label={`${label} 아래로`}
        disabled={index === length - 1}
        onClick={() => onMove(1)}
        className="rounded-lg p-1.5 text-ink-sub hover:bg-surface-alt disabled:opacity-30"
      >
        <ArrowDown className="size-4" aria-hidden />
      </button>
    </span>
  );
}

// 문자열 목록 편집 (하이라이트·포함 사항 등)
export function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
  hint,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">{label}</legend>
      {hint && <p className="text-xs text-ink-sub">{hint}</p>}
      <ul className="mt-2 space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1">
            <input
              aria-label={`${label} ${i + 1}`}
              className={INPUT_CLASS}
              value={item}
              placeholder={placeholder}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
            />
            <OrderButtons index={i} length={items.length} label={`${label} ${i + 1}`} onMove={(d) => onChange(move(items, i, d))} />
            <button
              type="button"
              aria-label={`${label} ${i + 1} 삭제`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="shrink-0 rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <Button variant="ghost" className="mt-2" onClick={() => onChange([...items, ""])}>
        <Plus className="size-4" aria-hidden />
        항목 추가
      </Button>
    </fieldset>
  );
}

// 서버 오류·검증 오류 표시
export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  const message = error instanceof Error ? error.message : String(error);
  const details = error instanceof ApiError ? error.details : [];
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p className="font-bold">{message}</p>
      {details.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5">
          {details.slice(0, 20).map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SavedNote({ show }: { show: boolean }) {
  return show ? (
    <p role="status" className="text-sm font-semibold text-brand-deep">
      저장했어요. 사이트에는 &lsquo;게시&rsquo;를 눌러야 반영돼요.
    </p>
  ) : null;
}

// 저장 버튼 + 진행 상태·오류를 한 번에 다루는 훅
export function useSaver() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saved, setSaved] = useState(false);
  const run = async (fn: () => Promise<void>) => {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      await fn();
      setSaved(true);
    } catch (e) {
      setError(e);
    } finally {
      setSaving(false);
    }
  };
  return { saving, error, saved, run, setSaved };
}
