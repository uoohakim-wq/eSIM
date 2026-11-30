"use client";

import { useEffect } from "react";

// 고정 헤더의 실제 높이를 CSS 변수(--header-h)로 → 섹션 이동 시 제목이 헤더에 가리지 않게 (메뉴 줄바꿈·확대에도 대응)
export default function HeaderHeightVar() {
  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const apply = () => document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  return null;
}
