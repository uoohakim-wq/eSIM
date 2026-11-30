"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackEvent, type AnalyticsParams } from "@/lib/analytics";

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  event: string;
  eventParams?: AnalyticsParams;
}

// 클릭 시 GA4 이벤트를 보내는 <a> (서버 컴포넌트에서도 사용 가능)
export default function TrackedLink({ event, eventParams, onClick, ...rest }: Props) {
  return (
    <a
      {...rest}
      onClick={(e) => {
        trackEvent(event, eventParams);
        onClick?.(e);
      }}
    />
  );
}
