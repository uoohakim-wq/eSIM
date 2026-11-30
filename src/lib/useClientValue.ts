"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const noopSubscribe = () => () => {};

// 정적 페이지: 서버 렌더 시점엔 쿼리를 알 수 없음 → 하이드레이션 후 URL 값 반영 (불일치 경고 없음)
export function useQueryParam(name: string): string | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}

// 방문자 기기 기준 오늘 날짜 "YYYY-MM-DD" (서버 렌더 시 null → 지난 날짜 필터는 하이드레이션 후 적용)
export function useTodayIso(): string | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => {
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    },
    () => null,
  );
}

// 요소가 화면에 보이는지 (모바일 하단 바를 요약 카드가 보일 때 숨기는 용도)
export function useInView(ref: RefObject<Element | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}

export const parseIntInRange = (value: string | null, min: number, max: number): number | null => {
  const n = Number(value);
  return value !== null && Number.isInteger(n) && n >= min && n <= max ? n : null;
};
