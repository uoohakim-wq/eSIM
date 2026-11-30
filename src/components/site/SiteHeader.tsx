import Link from "next/link";
import { Calculator } from "lucide-react";
import { SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import { INHOUSE_LINKS } from "@/data/siteContent";
import { INHOUSE_ENABLED } from "@/data/products";
import TrackedLink from "@/components/ui/TrackedLink";

export const NAV_SECTIONS = [
  { id: "calculator", label: "최저가 계산기" },
  { id: "esim", label: "eSIM 비교" },
  { id: "rental", label: "렌터카 비교" },
  { id: "community", label: "커뮤니티" },
] as const;

export type SectionId = (typeof NAV_SECTIONS)[number]["id"];

// 현재 페이지에 있는 섹션은 #id로, 없는 섹션은 메인(/#id)으로 이동
export function sectionHref(id: SectionId, localSections: readonly SectionId[]) {
  return localSections.includes(id) ? `#${id}` : `/#${id}`;
}

interface Props {
  localSections: readonly SectionId[];
}

export default function SiteHeader({ localSections }: Props) {
  const navLinkClass =
    "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold text-ink-sub transition hover:bg-surface-alt hover:text-ink";

  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-full">
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand text-white">
            <Calculator className="size-4" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-black tracking-tight text-ink">{SITE_NAME}</span>
          {/* 설명 문구: 견적 버튼(2단계)이 켜지면 좁은 화면에서 자리를 양보 */}
          <span
            className={`whitespace-nowrap border-l border-line pl-2 text-xs font-semibold text-ink-sub sm:text-sm ${
              INHOUSE_ENABLED ? "hidden md:inline" : ""
            }`}
          >
            {SITE_TAGLINE}
          </span>
        </Link>

        <nav aria-label="주요 메뉴" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV_SECTIONS.map((item) => (
              <li key={item.id}>
                <a href={sectionHref(item.id, localSections)} className={navLinkClass}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* 인하우스 상품(2단계) 오픈 시에만 견적 버튼 노출 */}
        {INHOUSE_ENABLED && (
          <TrackedLink
            href={INHOUSE_LINKS.quote}
            target="_blank"
            rel="noopener noreferrer"
            event="inhouse_click"
            eventParams={{ type: "quote", placement: "header" }}
            className="shrink-0 rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-hover"
          >
            맞춤 견적 받기
          </TrackedLink>
        )}
      </div>

      {/* 모바일: 4개 카테고리를 숨기지 않고 4칸 균등 줄로 제공 (좁으면 줄바꿈, 잘림 없음) */}
      <nav aria-label="주요 메뉴 (모바일)" className="border-t border-line-soft md:hidden">
        <ul className="mx-auto grid max-w-6xl grid-cols-4 gap-1 px-2 py-1">
          {NAV_SECTIONS.map((item) => (
            <li key={item.id}>
              <a
                href={sectionHref(item.id, localSections)}
                className="block break-keep rounded-full px-1 py-2 text-center text-[13px] font-semibold text-ink-sub transition hover:bg-surface-alt hover:text-ink"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
