import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents/partialPrefetching 비활성화:
  // 전 페이지 정적 사이트라 이점이 없고, 켜두면 dynamicParams=false 불가 → 목록 밖 경로가 404 대신 200(soft 404)으로 응답함.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
