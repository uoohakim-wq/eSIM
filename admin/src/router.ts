import { useEffect, useState } from "react";

// 해시 주소 기반 화면 이동 (#/products/abc) — 서버 설정 없이 새로고침·뒤로가기 지원
export function useRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const onChange = () => setParts(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return parts;
}

export const go = (path: string) => {
  window.location.hash = path;
};
