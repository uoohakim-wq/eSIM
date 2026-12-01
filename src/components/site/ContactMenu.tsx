"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, MessageCircle } from "lucide-react";
import { CONTACT_CHANNELS } from "@/data/siteContent";
import { trackEvent } from "@/lib/analytics";

// 헤더 '문의하기': 카카오톡 오픈채팅 / 네이버 톡톡 중 선택 (바깥 클릭·Esc로 닫힘)
export default function ContactMenu() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover"
      >
        <MessageCircle className="size-4" aria-hidden />
        문의하기
        <ChevronDown className={`size-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <ul
          id={menuId}
          className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-white py-1 shadow-xl shadow-black/10"
        >
          {CONTACT_CHANNELS.map((c) => (
            <li key={c.key}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackEvent("contact_click", { channel: c.key, placement: "header" });
                  setOpen(false);
                }}
                className="block px-4 py-3 text-sm font-semibold text-ink hover:bg-brand-tint focus-visible:bg-brand-tint"
              >
                {c.label}
                <span className="sr-only"> (새 창)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
