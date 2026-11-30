import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 전 페이지 정적 HTML로 내보내기 → out/ 폴더를 Cloudflare Workers 정적 자산으로 배포 (서버 불필요, wrangler.jsonc 참고)
  output: "export",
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
