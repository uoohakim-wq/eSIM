import { BedDouble, Car, MapPin, Plane } from "lucide-react";
import { PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { formatManWon } from "@/lib/format";

// 외부 이미지 없이 타이포그래피로 구성한 상품 썸네일 (이미지 로딩 실패·비율 문제 없음)
export default function ProductThumb({ product }: { product: InhouseProduct }) {
  const saving = product.marketPricePerPerson - product.pricePerPerson;

  return (
    <div className="relative flex aspect-[16/10] flex-col justify-between bg-brand-tint p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-brand-deep px-3 py-1 text-xs font-bold text-white">
          시중가 대비 {formatManWon(saving)} 절약
        </span>
        {PRODUCTS_ARE_SAMPLE && (
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink-sub">샘플</span>
        )}
      </div>
      <div className="text-brand-tint-ink">
        <p className="flex items-center gap-1 text-sm font-bold">
          <MapPin className="size-4" aria-hidden />
          {product.cityLabel}
        </p>
        <p className="mt-1 text-3xl font-black tracking-tight">
          {product.nights}박 {product.days}일
        </p>
        <p className="mt-2 flex gap-2" aria-hidden>
          {product.includes.flight && <Plane className="size-5" />}
          {product.includes.hotel4 && <BedDouble className="size-5" />}
          {product.includes.pickup && <Car className="size-5" />}
        </p>
      </div>
    </div>
  );
}
