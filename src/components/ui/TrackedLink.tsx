"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackEvent, type AnalyticsParams } from "@/lib/analytics";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  event: string;
  eventParams?: AnalyticsParams;
  // 쿠팡 파트너스 링크일 때만: 마우스를 올리거나 키보드로 포커스하면 상품명·쿠팡·링크 주소 카드를 표시
  hoverTitle?: string;
}

const isCoupangLink = (href: string | undefined) => !!href && /^https:\/\/link\.coupang\.com\//.test(href);

// 클릭 시 GA4 이벤트를 보내는 <a> (서버 컴포넌트에서도 사용 가능)
export default function TrackedLink({ event, eventParams, onClick, hoverTitle, className, children, ...rest }: Props) {
  const card = hoverTitle && isCoupangLink(rest.href) ? rest.href!.replace("https://", "") : null;
  return (
    <a
      {...rest}
      className={card ? `group/link relative ${className ?? ""}` : className}
      onClick={(e) => {
        trackEvent(event, eventParams);
        onClick?.(e);
      }}
    >
      {children}
      {/* 버튼 왼쪽에 표시해 목록(overflow-hidden) 안에서도 잘리지 않음. 링크 이름에는 포함되지 않게 aria-hidden */}
      {card && (
        <span
          aria-hidden
          className="pointer-events-none absolute right-full top-1/2 z-20 mr-2 hidden w-60 -translate-y-1/2 rounded-lg border border-line bg-white px-3 py-2 text-left font-normal leading-snug shadow-xl shadow-black/15 group-hover/link:block group-focus-visible/link:block"
        >
          <span className="block break-keep text-xs font-bold text-ink">{hoverTitle}</span>
          <span className="mt-0.5 block text-[11px] text-ink-muted">COUPANG</span>
          <span className="block break-all text-[11px] text-brand">{card}</span>
        </span>
      )}
    </a>
  );
}
