import { useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import type { InhouseProduct } from "@/data/products";
import ProductDetailView from "@/components/products/ProductDetailView";
import ProductLinkCard from "@/components/products/ProductLinkCard";
import type { Product } from "../../shared/schema";
import PreviewFrame from "./PreviewFrame";

const WIDTHS = { pc: 1280, mobile: 390 } as const;

// 관리용 필드를 뺀 사이트용 상품
const toSiteProduct = (p: Product): InhouseProduct => {
  const copy: Partial<Product> = { ...p };
  delete copy.status;
  delete copy.sortOrder;
  return copy as InhouseProduct;
};

// 저장 전 편집 내용을 실제 사이트 화면(상품 상세·목록 카드)으로 미리보기
export default function ProductPreview({ product, others }: { product: Product; others: Product[] }) {
  const [device, setDevice] = useState<keyof typeof WIDTHS>("pc");
  const [view, setView] = useState<"detail" | "card">("detail");
  const site = toSiteProduct({ ...product, images: product.images.filter(Boolean) });
  const related = others
    .filter((p) => p.id !== product.id && p.status === "published")
    .sort((a, b) => Number(b.region === product.region) - Number(a.region === product.region))
    .slice(0, 3)
    .map(toSiteProduct);

  const tab = (active: boolean) =>
    `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${active ? "bg-brand text-white" : "bg-white text-ink-sub hover:text-ink"}`;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1" role="group" aria-label="미리보기 화면">
          <button type="button" aria-pressed={view === "detail"} className={tab(view === "detail")} onClick={() => setView("detail")}>
            상세 페이지
          </button>
          <button type="button" aria-pressed={view === "card"} className={tab(view === "card")} onClick={() => setView("card")}>
            목록 카드
          </button>
        </div>
        <div className="flex gap-1" role="group" aria-label="미리보기 기기">
          <button type="button" aria-pressed={device === "pc"} className={tab(device === "pc")} onClick={() => setDevice("pc")}>
            <Monitor className="size-3.5" aria-hidden />
            PC
          </button>
          <button type="button" aria-pressed={device === "mobile"} className={tab(device === "mobile")} onClick={() => setDevice("mobile")}>
            <Smartphone className="size-3.5" aria-hidden />
            모바일
          </button>
        </div>
      </div>
      {site.images.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-white p-6 text-center text-sm text-ink-sub">
          이미지를 1장 이상 넣으면 미리보기가 나와요.
        </p>
      ) : (
        <PreviewFrame width={WIDTHS[device]} title="상품 미리보기">
          {view === "detail" ? (
            <ProductDetailView product={site} related={related} />
          ) : (
            <div className="bg-surface-alt p-6">
              <div className="mx-auto max-w-sm">
                <ProductLinkCard product={site} />
              </div>
            </div>
          )}
        </PreviewFrame>
      )}
      <p className="mt-2 text-xs text-ink-sub">
        미리보기는 저장 전 내용 기준이에요. 출발일 요금 규칙(성수기·출발 기간)은 현재 게시된 사이트 설정을 따라요.
      </p>
    </div>
  );
}
