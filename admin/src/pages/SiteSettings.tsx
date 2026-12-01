import { useState } from "react";
import { Plus, X } from "lucide-react";
import { settingsSchema, type Settings } from "../../shared/schema";
import { useStore } from "../store";
import { Button, Card, ErrorBox, INPUT_CLASS, PageHeader, SavedNote, TextArea, TextInput, Toggle, useSaver } from "../ui";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const BUSINESS_FIELDS: { key: keyof Settings["business"]; label: string; hint?: string }[] = [
  { key: "companyName", label: "상호" },
  { key: "ceo", label: "대표자" },
  { key: "address", label: "주소" },
  { key: "phone", label: "전화" },
  { key: "email", label: "이메일" },
  { key: "csHours", label: "고객센터 운영시간" },
  { key: "bizNumber", label: "사업자등록번호" },
  { key: "mailOrderNumber", label: "통신판매업 신고번호", hint: "여행 상품 직접 판매 시 표시" },
  { key: "tourismNumber", label: "관광사업(여행업) 등록번호", hint: "여행 상품 직접 판매 시 표시" },
  { key: "hostingProvider", label: "호스팅 제공자" },
];

export default function SiteSettings() {
  const { data, save } = useStore();
  const { saving, error, saved, run, setSaved } = useSaver();
  const [form, setForm] = useState<Settings | null>(data?.bundle.settings ?? null);
  if (!data || !form) return null;

  const dirty = JSON.stringify(form) !== JSON.stringify(data.bundle.settings);
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSaved(false);
    setForm({ ...form, [key]: value });
  };
  const check = settingsSchema.safeParse(form);

  return (
    <div className="space-y-6">
      <PageHeader
        title="사이트 설정"
        description="상품 영역 노출, 출발일 요금 규칙, 사업자 정보·문의 채널"
        actions={
          <Button variant="primary" disabled={!dirty || saving} onClick={() => void run(() => save("settings", form))}>
            {saving ? "저장 중…" : "저장"}
          </Button>
        }
      />
      <ErrorBox error={error} />
      <SavedNote show={saved && !dirty} />
      {!check.success && <ErrorBox error={new Error(check.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" / "))} />}

      <Card title="여행 상품 영역">
        <div className="space-y-3">
          <Toggle label="사이트에 여행 상품 메뉴·목록 보이기" checked={form.inhouseEnabled} onChange={(v) => set("inhouseEnabled", v)} />
          <Toggle
            label="샘플 상품 표시"
            checked={form.productsAreSample}
            onChange={(v) => set("productsAreSample", v)}
            hint="켜져 있으면 '샘플' 배지가 붙고 상품 페이지가 검색에 노출되지 않아요. 실제 판매 상품으로 바꾼 뒤 끄세요."
          />
          <TextArea label="취소·환불 안내" rows={2} value={form.cancellationNotice} onChange={(v) => set("cancellationNotice", v)} />
        </div>
      </Card>

      <Card title="출발일 요금 규칙">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="출발 가능 시작일" value={form.departureWindow.from} onChange={(v) => set("departureWindow", { ...form.departureWindow, from: v })} hint="YYYY-MM-DD" />
          <TextInput label="출발 가능 종료일" value={form.departureWindow.to} onChange={(v) => set("departureWindow", { ...form.departureWindow, to: v })} hint="YYYY-MM-DD" />
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-ink">주말 추가 요금 출발 요일</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {WEEKDAYS.map((label, day) => (
              <Toggle
                key={day}
                label={label}
                checked={form.weekendDepartureDays.includes(day)}
                onChange={(on) =>
                  set("weekendDepartureDays", on ? [...form.weekendDepartureDays, day].sort() : form.weekendDepartureDays.filter((d) => d !== day))
                }
              />
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-ink">성수기 기간</legend>
          <ul className="mt-2 space-y-2">
            {form.peakPeriods.map((p, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <input aria-label="성수기 이름" className={`${INPUT_CLASS} max-w-48`} value={p.label} onChange={(e) => set("peakPeriods", form.peakPeriods.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="성수기 시작일" className={`${INPUT_CLASS} max-w-36`} value={p.from} placeholder="YYYY-MM-DD" onChange={(e) => set("peakPeriods", form.peakPeriods.map((x, j) => (j === i ? { ...x, from: e.target.value } : x)))} />
                <span className="text-ink-sub">~</span>
                <input aria-label="성수기 종료일" className={`${INPUT_CLASS} max-w-36`} value={p.to} placeholder="YYYY-MM-DD" onChange={(e) => set("peakPeriods", form.peakPeriods.map((x, j) => (j === i ? { ...x, to: e.target.value } : x)))} />
                <button type="button" aria-label="성수기 삭제" onClick={() => set("peakPeriods", form.peakPeriods.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700">
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-2" onClick={() => set("peakPeriods", [...form.peakPeriods, { label: "", from: "", to: "" }])}>
            <Plus className="size-4" aria-hidden />
            성수기 추가
          </Button>
        </fieldset>
      </Card>

      <Card title="사업자 정보">
        <p className="mb-3 text-xs text-ink-sub">비워 두거나 &lsquo;(입력 필요)&rsquo;인 항목은 사이트에 표시되지 않아요.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {BUSINESS_FIELDS.map((f) => (
            <TextInput key={f.key} label={f.label} hint={f.hint} value={form.business[f.key]} onChange={(v) => set("business", { ...form.business, [f.key]: v })} />
          ))}
        </div>
      </Card>

      <Card title="문의 채널 · SNS">
        <fieldset>
          <legend className="text-sm font-semibold text-ink">문의하기 버튼 연결</legend>
          <ul className="mt-2 space-y-2">
            {form.contactChannels.map((c, i) => (
              <li key={i} className="grid gap-2 sm:grid-cols-[8rem_10rem_1fr_auto] sm:items-center">
                <input aria-label="채널 키" className={INPUT_CLASS} value={c.key} placeholder="kakao" onChange={(e) => set("contactChannels", form.contactChannels.map((x, j) => (j === i ? { ...x, key: e.target.value } : x)))} />
                <input aria-label="채널 이름" className={INPUT_CLASS} value={c.label} placeholder="카카오톡 오픈채팅" onChange={(e) => set("contactChannels", form.contactChannels.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="채널 주소" className={INPUT_CLASS} value={c.href} placeholder="https://" onChange={(e) => set("contactChannels", form.contactChannels.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)))} />
                <button type="button" aria-label="채널 삭제" onClick={() => set("contactChannels", form.contactChannels.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700">
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-2" onClick={() => set("contactChannels", [...form.contactChannels, { key: "", label: "", href: "" }])}>
            <Plus className="size-4" aria-hidden />
            채널 추가
          </Button>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-ink">SNS (푸터 표시, 주소가 빈 항목은 숨김)</legend>
          <ul className="mt-2 space-y-2">
            {form.socialLinks.map((s, i) => (
              <li key={i} className="grid gap-2 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
                <input aria-label="SNS 이름" className={INPUT_CLASS} value={s.label} onChange={(e) => set("socialLinks", form.socialLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label="SNS 주소" className={INPUT_CLASS} value={s.href} placeholder="https://" onChange={(e) => set("socialLinks", form.socialLinks.map((x, j) => (j === i ? { ...x, href: e.target.value } : x)))} />
                <button type="button" aria-label="SNS 삭제" onClick={() => set("socialLinks", form.socialLinks.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700">
                  <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="mt-2" onClick={() => set("socialLinks", [...form.socialLinks, { label: "", href: "" }])}>
            <Plus className="size-4" aria-hidden />
            SNS 추가
          </Button>
        </fieldset>
      </Card>
    </div>
  );
}
