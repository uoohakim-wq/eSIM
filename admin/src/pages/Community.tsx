import { useState } from "react";
import { Plus } from "lucide-react";
import { boardSchema, type Board } from "../../shared/schema";
import { useStore } from "../store";
import { Button, Card, ConfirmButton, ErrorBox, INPUT_CLASS, OrderButtons, PageHeader, SavedNote, TextInput, move, useSaver } from "../ui";

// 커뮤니티 게시판(카테고리) 설정 — 글·댓글 기능은 다음 단계. 지금은 게시판 구성만 관리
export default function Community() {
  const { data, save } = useStore();
  const { saving, error, saved, run, setSaved } = useSaver();
  const initial = [...(data?.bundle.community.boards ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const [boards, setBoards] = useState<Board[]>(initial);
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  if (!data) return null;

  const dirty = JSON.stringify(boards) !== JSON.stringify(initial);
  const update = (next: Board[]) => {
    setSaved(false);
    setBoards(next.map((b, i) => ({ ...b, sortOrder: i })));
  };
  const edit = (id: string, patch: Partial<Board>) => update(boards.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const candidate: Board = { id: newId.trim(), name: newName.trim(), description: "", visible: false, sortOrder: boards.length };
  const valid = boardSchema.safeParse(candidate).success && !boards.some((b) => b.id === candidate.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="커뮤니티 게시판"
        description="커뮤니티 메뉴에 들어갈 게시판 구성이에요. 글쓰기 기능은 다음 단계에서 열려요."
        actions={
          <Button variant="primary" disabled={!dirty || saving} onClick={() => void run(() => save("community", { boards }))}>
            {saving ? "저장 중…" : "저장"}
          </Button>
        }
      />
      <ErrorBox error={error} />
      <SavedNote show={saved && !dirty} />

      <Card>
        {boards.length === 0 ? (
          <p className="text-sm text-ink-sub">아직 게시판이 없어요. 아래에서 추가하세요.</p>
        ) : (
          <ul className="divide-y divide-line-soft">
            {boards.map((b, i) => (
              <li key={b.id} className="grid gap-2 py-3 sm:grid-cols-[auto_12rem_1fr_auto_auto] sm:items-center">
                <OrderButtons index={i} length={boards.length} label={b.name} onMove={(d) => update(move(boards, i, d))} />
                <input aria-label={`${b.id} 이름`} className={INPUT_CLASS} value={b.name} onChange={(e) => edit(b.id, { name: e.target.value })} />
                <input
                  aria-label={`${b.id} 설명`}
                  className={INPUT_CLASS}
                  placeholder="게시판 설명 (예: 일본 여행 후기를 나눠요)"
                  value={b.description}
                  onChange={(e) => edit(b.id, { description: e.target.value })}
                />
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                  <input type="checkbox" className="size-4 accent-brand" checked={b.visible} onChange={(e) => edit(b.id, { visible: e.target.checked })} />
                  공개
                </label>
                <ConfirmButton label="삭제" confirmLabel="삭제 확인" onConfirm={() => update(boards.filter((x) => x.id !== b.id))} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="게시판 추가">
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <TextInput label="id" value={newId} onChange={(v) => setNewId(v.toLowerCase())} hint="영문 소문자·하이픈 (예: japan-review)" />
          <TextInput label="이름" value={newName} onChange={setNewName} hint="예: 일본 여행 후기" />
          <Button
            disabled={!valid}
            onClick={() => {
              update([...boards, candidate]);
              setNewId("");
              setNewName("");
            }}
          >
            <Plus className="size-4" aria-hidden />
            추가
          </Button>
        </div>
        <p className="mt-2 text-xs text-ink-sub">새 게시판은 비공개로 추가돼요.</p>
      </Card>
    </div>
  );
}
