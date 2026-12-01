import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { INHOUSE_PRODUCTS, PRODUCT_PAGES_INDEXABLE, getProductById } from "@/data/products";
import { formatWon } from "@/lib/format";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import ProductDetailView from "@/components/products/ProductDetailView";

// 상품 목록 밖 경로는 실제 404 응답
export const dynamicParams = false;

// 인하우스 비공개(INHOUSE_ENABLED=false) 동안에도 미리보기용으로 생성 (메뉴·사이트맵 미노출, noindex)
export function generateStaticParams() {
  return INHOUSE_PRODUCTS.map((p) => ({ productId: p.id }));
}

type Params = Promise<{ productId: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) return {};

  return {
    title: `${product.title} | 1인 ${formatWon(product.pricePerPerson)}~`, // 뒤에 " | 새로트래블" 자동 추가
    description: `${product.summary}. 일차별 일정, 포함·불포함 사항, 인원별 총액을 한 번에 확인하세요.`,
    alternates: {
      canonical: `/products/${product.id}`,
    },
    // 미리보기·샘플 상품은 검색 노출 제외 (링크는 따라가도록 follow 유지)
    ...(!PRODUCT_PAGES_INDEXABLE && { robots: { index: false, follow: true } }),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { productId } = await params;
  const product = getProductById(productId);
  if (!product) notFound();

  const others = INHOUSE_PRODUCTS.filter((p) => p.id !== product.id);
  const related = [
    ...others.filter((p) => p.region === product.region),
    ...others.filter((p) => p.region !== product.region),
  ].slice(0, 3);

  return (
    <>
      <SiteHeader current="products" />
      <ProductDetailView product={product} related={related} />
      <SiteFooter />
    </>
  );
}
