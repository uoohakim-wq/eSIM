"use client";

import { useEffect, useState, type ComponentType } from "react";
import { ArrowUp } from "lucide-react";

export interface DockSection {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

// 페이지 안 섹션 이동용 플로팅 버튼 (오른쪽 아래)
// 넓은 화면: 아이콘 + 글자 / 좁은 화면: 아이콘만(이름은 aria-label). 현재 보고 있는 섹션은 강조.
// 첫 화면에서는 숨기고 스크롤을 내리면 나타남 (숨김 상태에서는 inert로 포커스 제외)
export default function SectionDock({ sections }: { sections: DockSection[] }) {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const targets = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;
    // 화면 세로 중앙을 지나는 섹션을 현재 섹션으로
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [sections]);

  const scrollTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  const itemClass = (isActive: boolean) =>
    `flex items-center gap-2 rounded-full border shadow-lg shadow-black/10 transition md:pr-4 ${
      isActive
        ? "border-brand bg-brand text-white"
        : "border-line bg-white text-ink hover:border-brand hover:text-brand-deep"
    }`;

  return (
    <nav
      aria-label="이 페이지 섹션 바로가기"
      inert={!visible}
      className={`fixed bottom-24 right-3 z-40 md:right-4 transition duration-300 motion-reduce:transition-none md:bottom-8 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ul className="flex flex-col items-end gap-1.5 md:gap-2">
        {sections.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={isActive ? "true" : undefined}
                aria-label={label}
                title={label}
                className={itemClass(isActive)}
              >
                <span className="grid size-9 place-items-center md:size-11">
                  <Icon className="size-4 md:size-5" aria-hidden />
                </span>
                <span className="hidden text-sm font-bold md:inline">{label}</span>
              </a>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={scrollTop} aria-label="맨 위로" title="맨 위로" className={itemClass(false)}>
            <span className="grid size-9 place-items-center md:size-11">
              <ArrowUp className="size-4 md:size-5" aria-hidden />
            </span>
            <span className="hidden text-sm font-bold md:inline">맨 위로</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
