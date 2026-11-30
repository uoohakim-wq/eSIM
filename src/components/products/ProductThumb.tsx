import { BedDouble, Car, MapPin, Plane } from "lucide-react";
import { PRODUCTS_ARE_SAMPLE, type InhouseProduct } from "@/data/products";
import { formatManWon } from "@/lib/format";

// 상품 썸네일: 대표 이미지 위에 지역·일정 표시. 이미지가 없거나 로딩 실패해도 진한 초록 배경으로 글자가 읽힘
export default function ProductThumb({ product }: { product: InhouseProduct }) {
  const saving =
    product.marketPricePerPerson !== null ? product.marketPricePerPerson - product.pricePerPerson : null;
  const image = product.images[0];

  return (
    <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden bg-brand-deep p-5 text-white">
      {image && (
        // 정적 내보내기라 next/image 최적화 대신 일반 img (가로세로 비율 고정 → 레이아웃 이동 없음)
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {/* 이미지 위 글자 대비 확보용 그라데이션 */}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/25 to-black/10" />

      <div className="relative flex items-start justify-between gap-2">
        {saving !== null && saving > 0 ? (
          <span className="rounded-full bg-brand-deep px-3 py-1 text-xs font-bold text-white">
            시중가 대비 {formatManWon(saving)} 절약
          </span>
        ) : (
          <span />
        )}
        {PRODUCTS_ARE_SAMPLE && (
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink-sub">샘플</span>
        )}
      </div>
      <div className="relative">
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
