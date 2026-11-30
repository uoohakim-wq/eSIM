// 상품 이미지: 대표 1장 + 보조 최대 3장. 비율 고정 → 로딩 중 레이아웃 이동 없음, 실패해도 배경색만 남음
export default function ProductGallery({ images, title }: { images: string[]; title: string }) {
  if (images.length === 0) return null;
  const [main, ...rest] = images;
  const thumbs = rest.slice(0, 3);

  return (
    <div className="grid gap-1 bg-surface-alt sm:grid-cols-[2fr_1fr]">
      <div className="aspect-[16/10] bg-brand-tint sm:row-span-3 sm:aspect-auto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={main} alt={`${title} 대표 이미지`} className="size-full object-cover" decoding="async" />
      </div>
      {thumbs.length > 0 && (
        <ul className="grid grid-cols-3 gap-1 sm:grid-cols-1" aria-label="추가 이미지">
          {thumbs.map((src, i) => (
            <li key={src} className="aspect-[4/3] bg-brand-tint sm:aspect-[16/9]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${title} 이미지 ${i + 2}`} className="size-full object-cover" loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
