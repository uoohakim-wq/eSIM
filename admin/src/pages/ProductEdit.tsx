import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff, ImagePlus, Plus, Trash2, X } from "lucide-react";
import { CITIES } from "@/data/japanData";
import { PRODUCT_STATUSES, STATUS_LABELS, productSchema, type ItineraryDay, type Product, type ScheduleItem } from "../../shared/schema";
import { api } from "../api";
import { useStore } from "../store";
import { go } from "../router";
import ProductPreview from "../preview/ProductPreview";
import {
  Button,
  Card,
  ErrorBox,
  INPUT_CLASS,
  NumberInput,
  OrderButtons,
  PageHeader,
  SavedNote,
  Select,
  StringListEditor,
  TextArea,
  TextInput,
  Toggle,
  move,
  useSaver,
} from "../ui";

// 이미지 목록: 업로드(R2) 또는 주소 붙여넣기, 첫 장이 대표 이미지
function ImageListEditor({ images, onChange, uploadReady }: { images: string[]; onChange: (v: string[]) => void; uploadReady: boolean }) {
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError(null);
    try {
      const added: string[] = [];
      for (const file of Array.from(files)) added.push((await api.upload(file)).url);
      onChange([...images, ...added]);
    } catch (e) {
      setError(e);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">이미지 (첫 장 = 대표 이미지)</legend>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {images.map((src, i) => (
          <li key={`${src}-${i}`} className="flex items-center gap-2 rounded-xl border border-line p-2">
            <img src={src} alt="" className="size-16 shrink-0 rounded-lg bg-surface-alt object-cover" />
            <span className="min-w-0 flex-1 truncate text-xs text-ink-sub" title={src}>
              {i === 0 && <strong className="mr-1 text-brand-deep">대표</strong>}
              {src}
            </span>
            <OrderButtons index={i} length={images.length} label={`이미지 ${i + 1}`} onMove={(d) => onChange(move(images, i, d))} />
            <button
              type="button"
              aria-label={`이미지 ${i + 1} 삭제`}
              onClick={() => onChange(images.filter((_, j) => j !== i))}
              className="rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => void upload(e.target.files)}
        />
        <Button disabled={!uploadReady || uploading} onClick={() => fileRef.current?.click()}>
          <ImagePlus className="size-4" aria-hidden />
          {uploading ? "올리는 중…" : "이미지 올리기"}
        </Button>
        <input
          aria-label="이미지 주소"
          className={`${INPUT_CLASS} max-w-sm`}
          placeholder="https://… 이미지 주소 붙여넣기"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Button
          variant="ghost"
          disabled={!url.trim()}
          onClick={() => {
            onChange([...images, url.trim()]);
            setUrl("");
          }}
        >
          <Plus className="size-4" aria-hidden />
          주소 추가
        </Button>
      </div>
      {!uploadReady && <p className="mt-1 text-xs text-ink-sub">이미지 저장소 설정 전이라 업로드는 꺼져 있어요. 주소로 추가할 수 있어요.</p>}
      <p className="mt-1 text-xs text-ink-sub">JPG·PNG·WEBP·GIF, 5MB 이하</p>
      <div className="mt-2">
        <ErrorBox error={error} />
      </div>
    </fieldset>
  );
}

// 다음 세부 일정 시간 기본값: 마지막 시간 + 1시간 (입력 편의)
function nextTime(last: string | undefined): string {
  if (!last || !/^\d{2}:\d{2}$/.test(last)) return "";
  return `${String(Math.min(23, Number(last.slice(0, 2)) + 1)).padStart(2, "0")}:${last.slice(3)}`;
}

// 하루 안의 시간대별 세부 일정 (시간 + 할 일, 여러 줄)
function ScheduleEditor({ day, items, onChange }: { day: number; items: ScheduleItem[]; onChange: (v: ScheduleItem[]) => void }) {
  const update = (i: number, patch: Partial<ScheduleItem>) => onChange(items.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <fieldset className="sm:col-span-2">
      <legend className="text-sm font-semibold text-ink">세부 일정</legend>
      <p className="text-xs text-ink-sub">시간대별 할 일을 순서대로 적어요. 시간은 비워도 돼요.</p>
      <ol className="mt-2 space-y-2">
        {items.map((s, i) => (
          <li key={i} className="flex items-center gap-1">
            <input
              type="time"
              aria-label={`${day}일차 세부 일정 ${i + 1} 시간`}
              className={`${INPUT_CLASS.replace("w-full ", "")} w-32 shrink-0`}
              value={s.time}
              onChange={(e) => update(i, { time: e.target.value })}
            />
            <input
              aria-label={`${day}일차 세부 일정 ${i + 1} 내용`}
              className={`${INPUT_CLASS} min-w-0 flex-1`}
              placeholder="예: 인천공항 출발, 오사카성 관람"
              value={s.text}
              onChange={(e) => update(i, { text: e.target.value })}
            />
            <OrderButtons index={i} length={items.length} label={`${day}일차 세부 일정 ${i + 1}`} onMove={(d) => onChange(move(items, i, d))} />
            <button
              type="button"
              aria-label={`${day}일차 세부 일정 ${i + 1} 삭제`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="shrink-0 rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700"
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <Button variant="ghost" className="mt-2" onClick={() => onChange([...items, { time: nextTime(items.at(-1)?.time), text: "" }])}>
        <Plus className="size-4" aria-hidden />
        세부 일정 추가
      </Button>
    </fieldset>
  );
}

function ItineraryEditor({ days, onChange }: { days: ItineraryDay[]; onChange: (v: ItineraryDay[]) => void }) {
  const renumber = (list: ItineraryDay[]) => list.map((d, i) => ({ ...d, day: i + 1 }));
  const update = (i: number, patch: Partial<ItineraryDay>) => onChange(days.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">일차별 일정</legend>
      <ol className="mt-2 space-y-3">
        {days.map((d, i) => (
          <li key={i} className="rounded-xl border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm text-brand-deep">{d.day}일차</strong>
              <span className="flex">
                <OrderButtons index={i} length={days.length} label={`${d.day}일차`} onMove={(delta) => onChange(renumber(move(days, i, delta)))} />
                <button
                  type="button"
                  aria-label={`${d.day}일차 삭제`}
                  onClick={() => onChange(renumber(days.filter((_, j) => j !== i)))}
                  className="rounded-lg p-1.5 text-ink-sub hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </span>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <TextInput label="제목" value={d.title} onChange={(v) => update(i, { title: v })} />
              <TextInput label="숙박" value={d.stay} onChange={(v) => update(i, { stay: v })} hint="귀국일은 -" />
              <div className="sm:col-span-2">
                <TextArea label="하루 요약 (선택)" rows={2} value={d.description} onChange={(v) => update(i, { description: v })} />
              </div>
              <ScheduleEditor day={d.day} items={d.schedule ?? []} onChange={(v) => update(i, { schedule: v })} />
              <TextInput label="식사" value={d.meals} onChange={(v) => update(i, { meals: v })} />
            </div>
          </li>
        ))}
      </ol>
      <Button
        variant="ghost"
        className="mt-2"
        onClick={() => onChange([...days, { day: days.length + 1, title: "", description: "", schedule: [], meals: "", stay: "" }])}
      >
        <Plus className="size-4" aria-hidden />
        일차 추가
      </Button>
    </fieldset>
  );
}

export default function ProductEdit({ id }: { id: string }) {
  const { data, save } = useStore();
  const { saving, error, saved, run, setSaved } = useSaver();
  const [showPreview, setShowPreview] = useState(true);

  const original = useMemo(() => {
    const stored = data?.bundle.products.find((p) => p.id === id);
    if (stored) return { product: stored, isNew: false };
    const draft = sessionStorage.getItem(`draft:${id}`);
    return draft ? { product: JSON.parse(draft) as Product, isNew: true } : null;
  }, [data, id]);

  const [form, setForm] = useState<Product | null>(original?.product ?? null);
  const dirty = Boolean(form && original && JSON.stringify(form) !== JSON.stringify(original.product));

  // 저장하지 않은 변경이 있으면 페이지를 떠날 때 경고
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!data) return null;
  if (!original || !form) {
    return (
      <div className="space-y-4">
        <PageHeader title="상품을 찾을 수 없어요" />
        <Button onClick={() => go("/products")}>목록으로</Button>
      </div>
    );
  }

  const set = <K extends keyof Product>(key: K, value: Product[K]) => {
    setSaved(false);
    setForm({ ...form, [key]: value });
  };

  // 입력 중 검증: 항목별 오류 문구
  const check = productSchema.safeParse(form);
  const fieldErrors = new Map<string, string>();
  if (!check.success) for (const issue of check.error.issues) fieldErrors.set(issue.path.join("."), issue.message);
  const err = (path: string) => fieldErrors.get(path);
  const idTaken = form.id !== original.product.id && data.bundle.products.some((p) => p.id === form.id);

  const submit = () =>
    run(async () => {
      if (idTaken) throw new Error(`주소 "${form.id}"를 다른 상품이 쓰고 있어요`);
      const next = original.isNew ? [...data.bundle.products, form] : data.bundle.products.map((p) => (p.id === original.product.id ? form : p));
      await save("products", next);
      sessionStorage.removeItem(`draft:${id}`);
      if (form.id !== id) go(`/products/${encodeURIComponent(form.id)}`);
    });

  const categoryOptions = data.bundle.categories.map((c) => ({ value: c.id, label: c.visible ? c.name : `${c.name} (숨김)` }));

  return (
    <div className="space-y-6">
      <div>
        <button type="button" onClick={() => go("/products")} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-sub hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          상품 목록
        </button>
      </div>
      <PageHeader
        title={form.title || "새 상품"}
        description={original.isNew ? "아직 저장하지 않은 새 상품이에요." : `/products/${original.product.id}`}
        actions={
          <>
            <Button variant="ghost" onClick={() => setShowPreview((v) => !v)}>
              {showPreview ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
              미리보기 {showPreview ? "닫기" : "열기"}
            </Button>
            <Button variant="primary" disabled={saving || !dirty} onClick={() => void submit()}>
              {saving ? "저장 중…" : "저장"}
            </Button>
          </>
        }
      />
      <ErrorBox error={error} />
      <SavedNote show={saved && !dirty} />
      {!check.success && (
        <p className="text-sm font-semibold text-amber-700">입력이 필요한 항목이 {fieldErrors.size}개 있어요. 저장하면 이유를 알려드려요.</p>
      )}

      <div className={`grid gap-6 ${showPreview ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" : ""}`}>
        <div className="min-w-0 space-y-6">
          <Card title="기본 정보">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="상품 주소 (id)"
                value={form.id}
                onChange={(v) => set("id", v.toLowerCase())}
                error={idTaken ? "이미 쓰는 주소예요" : err("id")}
                hint="영문 소문자·숫자·하이픈. 공개 후 바꾸면 기존 링크가 끊겨요."
              />
              <Select label="상태" value={form.status} onChange={(v) => set("status", v as Product["status"])} options={PRODUCT_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] }))} hint="공개만 사이트에 나와요" />
              <div className="sm:col-span-2">
                <TextInput label="상품명" value={form.title} onChange={(v) => set("title", v)} error={err("title")} />
              </div>
              <div className="sm:col-span-2">
                <TextInput label="한 줄 소개" value={form.summary} onChange={(v) => set("summary", v)} error={err("summary")} />
              </div>
              <div className="sm:col-span-2">
                <TextArea label="상품 소개" rows={5} value={form.description} onChange={(v) => set("description", v)} error={err("description")} />
              </div>
              <Select label="카테고리" value={form.region} onChange={(v) => set("region", v)} options={categoryOptions} />
              <Select
                label="계산기 도시 연결"
                value={form.citySlug ?? ""}
                onChange={(v) => set("citySlug", v || null)}
                options={[{ value: "", label: "연결 안 함" }, ...CITIES.map((c) => ({ value: c.slug, label: c.name }))]}
                hint="일본 도시 상품이면 상세 페이지에 통신·교통비 계산기 안내가 나와요"
              />
              <TextInput label="여행지 표시" value={form.cityLabel} onChange={(v) => set("cityLabel", v)} error={err("cityLabel")} placeholder="예: 일본 도쿄" />
              <TextInput label="출발 조건" value={form.departure} onChange={(v) => set("departure", v)} error={err("departure")} />
              <NumberInput label="박" value={form.nights} onChange={(v) => set("nights", v ?? 0)} error={err("nights")} suffix="박" />
              <NumberInput label="일" value={form.days} onChange={(v) => set("days", v ?? 1)} error={err("days")} suffix="일" />
            </div>
            <div className="mt-4">
              <StringListEditor label="태그" items={form.tags} onChange={(v) => set("tags", v)} placeholder="예: 소규모 그룹" />
            </div>
            <fieldset className="mt-4">
              <legend className="text-sm font-semibold text-ink">포함 조건 (목록 필터)</legend>
              <div className="mt-2 flex flex-wrap gap-4">
                <Toggle label="항공 포함" checked={form.includes.flight} onChange={(v) => set("includes", { ...form.includes, flight: v })} />
                <Toggle label="4성급 이상 숙소" checked={form.includes.hotel4} onChange={(v) => set("includes", { ...form.includes, hotel4: v })} />
                <Toggle label="공항 픽업" checked={form.includes.pickup} onChange={(v) => set("includes", { ...form.includes, pickup: v })} />
              </div>
            </fieldset>
          </Card>

          <Card title="이미지">
            <ImageListEditor images={form.images} onChange={(v) => set("images", v)} uploadReady={data.mediaReady} />
            {err("images") && <p className="mt-2 text-xs font-semibold text-red-700">{err("images")}</p>}
          </Card>

          <Card title="가격">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberInput label="성인 1인 기본가" value={form.pricePerPerson} onChange={(v) => set("pricePerPerson", v ?? 0)} suffix="원" hint="평일·비수기 출발, 2인 1실" />
              <NumberInput label="아동 1인 기본가" value={form.childPricePerPerson} nullable onChange={(v) => set("childPricePerPerson", v)} suffix="원" hint="비우면 '문의 시 안내'" />
              <NumberInput label="1인 예약금" value={form.depositPerPerson} onChange={(v) => set("depositPerPerson", v ?? 0)} suffix="원" />
              <NumberInput
                label="시중가 (비교용)"
                value={form.marketPricePerPerson}
                nullable
                onChange={(v) => set("marketPricePerPerson", v)}
                suffix="원"
                hint="근거가 있을 때만. 비우면 사이트에 비교 표시 안 함"
              />
              <NumberInput label="주말(금·토) 출발 추가" value={form.pricing.weekendSurcharge} onChange={(v) => set("pricing", { ...form.pricing, weekendSurcharge: v ?? 0 })} suffix="원" />
              <NumberInput label="성수기 출발 추가" value={form.pricing.peakSurcharge} onChange={(v) => set("pricing", { ...form.pricing, peakSurcharge: v ?? 0 })} suffix="원" />
            </div>
          </Card>

          <Card title="상세 내용">
            <div className="space-y-6">
              <StringListEditor label="여행 하이라이트" items={form.highlights} onChange={(v) => set("highlights", v)} />
              <ItineraryEditor days={form.itinerary} onChange={(v) => set("itinerary", v)} />
              <StringListEditor label="포함 사항" items={form.included} onChange={(v) => set("included", v)} />
              <StringListEditor label="불포함 사항" items={form.excluded} onChange={(v) => set("excluded", v)} />
            </div>
          </Card>
        </div>

        {showPreview && (
          <div className="min-w-0 xl:sticky xl:top-6 xl:self-start">
            <Card title="미리보기">
              <ProductPreview product={form} others={data.bundle.products} />
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
