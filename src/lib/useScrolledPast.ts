"use client";

import { useEffect, useState, type RefObject } from "react";

// 대상 요소가 화면 위쪽으로 완전히 지나갔는지 감지 (모바일 하단 고정 바 노출용)
export function useScrolledPast(ref: RefObject<Element | null>) {
  const [scrolledPast, setScrolledPast] = useState(false);

  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setScrolledPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [ref]);

  return scrolledPast;
}
