import type { ReactNode } from "react";

export const STICKY_ACTION_CLASS =
  "inline-flex shrink-0 items-center gap-1 rounded-full bg-brand px-5 py-3 text-base font-bold text-white hover:bg-brand-hover";

interface Props {
  visible: boolean;
  caption: string;
  amount: string;
  action: ReactNode; // STICKY_ACTION_CLASS를 쓴 버튼 또는 링크
}

// 모바일: 핵심 카드를 지나 스크롤하면 하단에 고정 노출 (숨김 상태에서는 inert로 포커스 제외)
export default function MobileStickyBar({ visible, caption, amount, action }: Props) {
  return (
    <div
      inert={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink-sub">{caption}</p>
          <p className="text-lg font-black tabular-nums text-ink">{amount}</p>
        </div>
        {action}
      </div>
    </div>
  );
}
