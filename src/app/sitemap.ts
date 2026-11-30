import type { MetadataRoute } from "next";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";

const SITE_URL = "https://your-domain.com"; // ← 본인 도메인으로 변경

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
  ];

  for (const city of CITIES) {
    for (const days of DAYS_OPTIONS) {
      routes.push({
        url: `${SITE_URL}/${city.slug}/${days}days`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  return routes;
}
