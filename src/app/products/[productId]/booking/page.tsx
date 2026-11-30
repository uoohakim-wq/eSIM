import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { INHOUSE_PRODUCTS, getProductById } from "@/data/products";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Breadcrumb from "@/components/ui/Breadcrumb";
import BookingFlow from "@/components/products/BookingFlow";
import ProductPageNotice from "@/components/products/ProductPageNotice";

const LOCAL_SECTIONS = [] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return INHOUSE_PRODUCTS.map((p) => ({ productId: p.id }));
}

type Params = Promise<{ productId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) return {};
  return {
    title: `예약 신청 · ${product.title}`,
    alternates: { canonical: `/products/${product.id}/booking` },
    // 예약 단계 페이지는 항상 검색 제외
    robots: { index: false, follow: false },
  };
}

export default async function BookingPage({ params }: { params: Params }) {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) notFound();

  return (
    <>
      <SiteHeader localSections={LOCAL_SECTIONS} />
      <main className="bg-surface-alt">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
          <Breadcrumb
            items={[
              { label: "홈", href: "/" },
              { label: "여행 상품", href: "/products" },
              { label: `${product.cityLabel} ${product.nights}박 ${product.days}일`, href: `/products/${product.id}` },
              { label: "예약 신청" },
            ]}
          />
          <ProductPageNotice />
          <h1 className="mt-6 text-3xl font-black tracking-tight text-ink sm:text-4xl">예약 신청</h1>
          <p className="mt-2 break-keep text-ink-sub">{product.title}</p>
          <BookingFlow product={product} />
        </div>
      </main>
      <SiteFooter localSections={LOCAL_SECTIONS} />
    </>
  );
}
