import type { MetadataRoute } from "next";
import { CITIES, DAYS_OPTIONS, SITE_URL, LAST_UPDATED } from "@/data/japanData";
import { INHOUSE_PRODUCTS, PRODUCT_PAGES_INDEXABLE } from "@/data/products";

// 정적 내보내기(output: "export")에서 빌드 시 파일로 생성
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(LAST_UPDATED);

  const routes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];

  routes.push({ url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 });
  routes.push({ url: `${SITE_URL}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 });

  for (const city of CITIES) {
    for (const days of DAYS_OPTIONS) {
      routes.push({
        url: `${SITE_URL}/${city.slug}/${days}days`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  // 샘플 상품 상세는 noindex이므로 실제 상품으로 교체된 뒤에만 사이트맵에 포함
  // 상품 페이지는 공개 + 실제 상품일 때만 (예약 신청 페이지는 항상 제외)
  if (PRODUCT_PAGES_INDEXABLE) {
    routes.push({ url: `${SITE_URL}/products`, lastModified, changeFrequency: "weekly", priority: 0.8 });
    for (const product of INHOUSE_PRODUCTS) {
      routes.push({
        url: `${SITE_URL}/products/${product.id}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return routes;
}
