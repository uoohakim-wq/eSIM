"use client";

import { useEffect } from "react";
import { ADSENSE_CLIENT } from "@/lib/adsense";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// 반응형 디스플레이 광고 1칸. 광고가 채워지지 않으면(승인 전·재고 없음) globals.css에서 영역째 숨김
// contained: 페이지 폭 컨테이너(여백 포함)로 감쌀지. 이미 섹션 안에 넣을 때는 false
export default function AdSlot({ slot, className = "", contained = true }: { slot: string; className?: string; contained?: boolean }) {
  useEffect(() => {
    if (!slot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 광고 차단기 등으로 스크립트가 없으면 무시
    }
  }, [slot]);

  if (!slot) return null;

  return (
    <aside aria-label="광고" className={`ad-slot ${className}`}>
      <div className={contained ? "mx-auto max-w-4xl px-4 py-8 sm:px-6" : ""}>
        <p className="mb-1 text-center text-[11px] text-ink-muted">광고</p>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
