import type { MetadataRoute } from "next";
import { CITIES, DAYS_OPTIONS, SITE_URL, LAST_UPDATED } from "@/data/japanData";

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

  return routes;
}
