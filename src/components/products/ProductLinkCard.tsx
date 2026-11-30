import Link from "next/link";
import type { InhouseProduct } from "@/data/products";
import { priceRange } from "@/lib/departures";
import { formatWon } from "@/lib/format";
import ProductThumb from "@/components/products/ProductThumb";

// 상품 목록·관련 상품용 카드: 카드 전체가 상세 페이지 링크
export default function ProductLinkCard({ product }: { product: InhouseProduct }) {
  const range = priceRange(product);

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-xl shadow-black/5 transition hover:-translate-y-0.5 hover:border-brand motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <ProductThumb product={product} />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="break-keep text-lg font-bold leading-snug text-ink group-hover:underline group-hover:underline-offset-4">
          {product.title}
        </h3>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {product.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-tint-ink">
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-5">
          {product.marketPricePerPerson !== null && (
            <p className="text-sm tabular-nums text-ink-sub">
              시중가 1인 <span className="line-through">{formatWon(product.marketPricePerPerson)}</span>
            </p>
          )}
          <p className="text-xl font-black tabular-nums text-ink">1인 {formatWon(range.min)}~</p>
          {range.max > range.min && (
            <p className="text-xs tabular-nums text-ink-sub">출발일에 따라 최대 {formatWon(range.max)}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
