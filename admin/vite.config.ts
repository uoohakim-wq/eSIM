import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// 어드민 화면 빌드. 미리보기에서 공개 사이트 컴포넌트(../src)를 그대로 가져다 씀
export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: fileURLToPath(new URL("../src/", import.meta.url)) },
      // Next 전용 링크 → 미리보기 안에서는 이동하지 않는 일반 링크
      { find: "next/link", replacement: fileURLToPath(new URL("./src/preview/NextLinkShim.tsx", import.meta.url)) },
    ],
    dedupe: ["react", "react-dom"],
  },
  build: { outDir: "dist", emptyOutDir: true, sourcemap: false },
  server: {
    port: 5173,
    // 로컬: wrangler dev(8811)의 API로 전달
    proxy: { "/api": { target: "http://localhost:8811", changeOrigin: false } },
  },
});
