import { useState } from "react";
import { Plus } from "lucide-react";
import { categorySchema, type Category } from "../../shared/schema";
import { useStore } from "../store";
import { Button, Card, ConfirmButton, ErrorBox, INPUT_CLASS, OrderButtons, PageHeader, SavedNote, TextInput, move, useSaver } from "../ui";

// 여행 상품 카테고리(지역): 이름·순서·숨김. 상품이 있는 카테고리는 삭제 불가
export default function Categories() {
  const { data, save } = useStore();
  const { saving, error, saved, run, setSaved } = useSaver();
  const initial = [...(data?.bundle.categories ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const [list, setList] = useState<Category[]>(initial);
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  if (!data) return null;

  const counts = new Map<string, number>();
  for (const p of data.bundle.products) counts.set(p.region, (counts.get(p.region) ?? 0) + 1);
  const dirty = JSON.stringify(list) !== JSON.stringify(initial);
  const update = (next: Category[]) => {
    setSaved(false);
    setList(next.map((c, i) => ({ ...c, sortOrder: i })));
  };

  const candidate = { id: newId.trim(), name: newName.trim(), visible: true, sortOrder: list.length };
  const newCheck = categorySchema.safeParse(candidate);
  const newIdTaken = list.some((c) => c.id === candidate.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="카테고리"
        description="여행 상품 목록의 지역 탭이에요. 숨긴 카테고리와 그 상품은 사이트에 나오지 않아요."
        actions={
          <Button variant="primary" disabled={!dirty || saving} onClick={() => void run(() => save("categories", list))}>
            {saving ? "저장 중…" : "저장"}
          </Button>
        }
      />
      <ErrorBox error={error} />
      <SavedNote show={saved && !dirty} />

      <Card>
        <ul className="divide-y divide-line-soft">
          {list.map((c, i) => {
            const n = counts.get(c.id) ?? 0;
            return (
              <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                <OrderButtons index={i} length={list.length} label={c.name} onMove={(d) => update(move(list, i, d))} />
                <input
                  aria-label={`${c.id} 이름`}
                  className={`${INPUT_CLASS} max-w-48`}
                  value={c.name}
                  onChange={(e) => update(list.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))}
                />
                <span className="text-xs text-ink-sub">
                  id: {c.id} · 상품 {n}개
                </span>
                <label className="ml-auto inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    className="size-4 accent-brand"
                    checked={c.visible}
                    onChange={(e) => update(list.map((x) => (x.id === c.id ? { ...x, visible: e.target.checked } : x)))}
                  />
                  사이트에 보이기
                </label>
                <ConfirmButton
                  label="삭제"
                  confirmLabel="삭제 확인"
                  disabled={n > 0}
                  onConfirm={() => update(list.filter((x) => x.id !== c.id))}
                />
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-ink-sub">상품이 있는 카테고리는 삭제할 수 없어요. 상품을 다른 카테고리로 옮기거나 숨기세요.</p>
      </Card>

      <Card title="카테고리 추가">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <TextInput label="id" value={newId} onChange={(v) => setNewId(v.toLowerCase())} hint="영문 소문자·하이픈 (예: china)" error={newIdTaken ? "이미 있는 id예요" : undefined} />
          <TextInput label="이름" value={newName} onChange={setNewName} hint="예: 중국" />
          <Button
            disabled={!newCheck.success || newIdTaken}
            onClick={() => {
              update([...list, candidate]);
              setNewId("");
              setNewName("");
            }}
          >
            <Plus className="size-4" aria-hidden />
            추가
          </Button>
        </div>
      </Card>
    </div>
  );
}
