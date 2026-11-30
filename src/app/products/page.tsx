import type { Metadata } from "next";
import { PRODUCT_PAGES_INDEXABLE } from "@/data/products";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Breadcrumb from "@/components/ui/Breadcrumb";
import ProductCatalog from "@/components/products/ProductCatalog";
import ProductPageNotice from "@/components/products/ProductPageNotice";

export const metadata: Metadata = {
  title: "여행 상품",
  description: "일본·동남아·유럽·하와이·제주 여행 상품을 출발일별 요금과 일차별 일정으로 확인하세요.",
  alternates: { canonical: "/products" },
  ...(!PRODUCT_PAGES_INDEXABLE && { robots: { index: false, follow: true } }),
};


export default function ProductsPage() {
  return (
    <>
      <SiteHeader current="products" />
      <main className="bg-surface-alt">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
          <Breadcrumb items={[{ label: "홈", href: "/" }, { label: "여행 상품" }]} />
          <ProductPageNotice />
          <h1 className="mt-6 text-3xl font-black tracking-tight text-ink sm:text-4xl">여행 상품</h1>
          <p className="mt-3 break-keep text-ink-sub">
            출발일마다 요금이 달라요. 상품을 열면 기본가에 주말·성수기 추가 요금을 더한 출발일별 정확한 금액을 볼 수 있어요.
          </p>
          <ProductCatalog />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
