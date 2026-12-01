import { useState } from "react";
import { Copy, Pencil, Plus } from "lucide-react";
import { PRODUCT_STATUSES, STATUS_LABELS, emptyProduct, type Product } from "../../shared/schema";
import { useStore } from "../store";
import { go } from "../router";
import { Button, ConfirmButton, ErrorBox, OrderButtons, PageHeader, SavedNote, move, useSaver } from "../ui";

const STATUS_STYLE: Record<Product["status"], string> = {
  published: "bg-brand-tint text-brand-tint-ink",
  draft: "bg-amber-100 text-amber-800",
  hidden: "bg-surface-alt text-ink-sub",
};

// 새 상품·복제 상품의 임시 주소 (편집 화면에서 바꿀 수 있음)
const uniqueId = (base: string, taken: Set<string>) => {
  let i = 1;
  let id = base;
  while (taken.has(id)) id = `${base}-${++i}`;
  return id;
};

export default function ProductList() {
  const { data, save } = useStore();
  const { saving, error, saved, run } = useSaver();
  const [category, setCategory] = useState("all");
  if (!data) return null;
  const { products, categories } = data.bundle;
  const ordered = [...products].sort((a, b) => a.sortOrder - b.sortOrder);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? id;
  const shown = ordered.filter((p) => category === "all" || p.region === category);
  const taken = new Set(products.map((p) => p.id));

  const persist = (next: Product[]) => run(() => save("products", next.map((p, i) => ({ ...p, sortOrder: i }))));

  const create = () => {
    const region = category !== "all" ? category : (categories[0]?.id ?? "japan");
    const id = uniqueId("new-product", taken);
    const p = { ...emptyProduct(region, ordered.length), id };
    // 작성 중 상태로 먼저 만들고 편집 화면으로 (필수 항목은 편집 화면에서 채움)
    sessionStorage.setItem(`draft:${id}`, JSON.stringify(p));
    go(`/products/${id}`);
  };

  const duplicate = (p: Product) => {
    const copy: Product = { ...structuredClone(p), id: uniqueId(`${p.id}-copy`, taken), title: `${p.title} (복사본)`, status: "draft", sortOrder: ordered.length };
    void persist([...ordered, copy]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="여행 상품"
        description="순서는 사이트 목록 순서예요. '공개' 상태이고 카테고리가 보일 때만 사이트에 나와요."
        actions={
          <Button variant="primary" onClick={create}>
            <Plus className="size-4" aria-hidden />새 상품
          </Button>
        }
      />

      <div className="flex flex-wrap gap-1" role="group" aria-label="카테고리 필터">
        {[{ id: "all", name: "전체" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => setCategory(c.id)}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${category === c.id ? "bg-brand text-white" : "bg-white text-ink-sub hover:text-ink"}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <ErrorBox error={error} />
      <SavedNote show={saved} />

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <thead className="border-b border-line bg-surface-alt text-xs text-ink-sub">
            <tr>
              <th className="px-3 py-2 font-semibold">순서</th>
              <th className="px-3 py-2 font-semibold">상품</th>
              <th className="px-3 py-2 font-semibold">카테고리</th>
              <th className="px-3 py-2 font-semibold">상태</th>
              <th className="px-3 py-2 text-right font-semibold">1인 기본가</th>
              <th className="px-3 py-2 font-semibold">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-soft">
            {shown.map((p) => {
              const index = ordered.indexOf(p);
              return (
                <tr key={p.id}>
                  <td className="px-3 py-2">
                    <OrderButtons index={index} length={ordered.length} label={p.title} onMove={(d) => void persist(move(ordered, index, d))} />
                  </td>
                  <td className="px-3 py-2">
                    <a href={`#/products/${encodeURIComponent(p.id)}`} className="font-bold text-ink hover:underline">
                      {p.title || "(제목 없음)"}
                    </a>
                    <p className="text-xs text-ink-sub">
                      /products/{p.id} · {p.nights}박 {p.days}일
                    </p>
                  </td>
                  <td className="px-3 py-2 text-ink-sub">{catName(p.region)}</td>
                  <td className="px-3 py-2">
                    {/* 목록에서 바로 상태 변경 (공개·숨김·작성 중) → 즉시 저장, 사이트 반영은 게시 후 */}
                    <select
                      aria-label={`${p.title} 상태`}
                      value={p.status}
                      disabled={saving}
                      onChange={(e) => void persist(ordered.map((x) => (x.id === p.id ? { ...x, status: e.target.value as Product["status"] } : x)))}
                      className={`cursor-pointer rounded-full border-0 py-1 pl-2.5 pr-7 text-xs font-bold focus:ring-2 focus:ring-brand disabled:opacity-50 ${STATUS_STYLE[p.status]}`}
                    >
                      {PRODUCT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABELS[s]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{p.pricePerPerson.toLocaleString("ko-KR")}원</td>
                  <td className="px-3 py-2">
                    <span className="flex flex-wrap gap-1">
                      <Button variant="ghost" onClick={() => go(`/products/${p.id}`)} aria-label={`${p.title} 편집`}>
                        <Pencil className="size-4" aria-hidden />
                        편집
                      </Button>
                      <Button variant="ghost" disabled={saving} onClick={() => duplicate(p)} aria-label={`${p.title} 복제`}>
                        <Copy className="size-4" aria-hidden />
                        복제
                      </Button>
                      <ConfirmButton
                        label="삭제"
                        confirmLabel="삭제 확인"
                        disabled={saving}
                        onConfirm={() => void persist(ordered.filter((x) => x.id !== p.id))}
                      />
                    </span>
                  </td>
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-ink-sub">
                  이 카테고리에 상품이 없어요.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-sub">삭제도 &lsquo;게시&rsquo; 전까지는 사이트에 반영되지 않고, 게시 이력에서 되돌릴 수 있어요.</p>
    </div>
  );
}
