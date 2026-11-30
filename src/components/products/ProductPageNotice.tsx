import { Info } from "lucide-react";
import { INHOUSE_ENABLED, PRODUCTS_ARE_SAMPLE } from "@/data/products";

// 상품 페이지 상단 안내: 공개 전 미리보기·샘플 데이터 여부를 숨기지 않고 표시
export default function ProductPageNotice() {
  if (INHOUSE_ENABLED && !PRODUCTS_ARE_SAMPLE) return null;
  return (
    <p className="mt-4 flex items-start gap-2 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink-sub">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        {!INHOUSE_ENABLED && "공개 전 미리보기 화면이에요. 아직 메뉴와 검색에는 노출되지 않아요. "}
        {PRODUCTS_ARE_SAMPLE && "화면 구성을 위한 샘플 상품이라 출발일·가격·포함 사항은 예시예요."}
      </span>
    </p>
  );
}
