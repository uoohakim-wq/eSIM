import Link from "next/link";
import { Calculator } from "lucide-react";
import { SITE_NAME, SITE_TAGLINE } from "@/data/japanData";
import { INHOUSE_LINKS, isPlaceholderUrl } from "@/data/siteContent";
import { INHOUSE_ENABLED } from "@/data/products";
import TrackedLink from "@/components/ui/TrackedLink";
import HeaderHeightVar from "@/components/site/HeaderHeightVar";
import ContactMenu from "@/components/site/ContactMenu";

// 상단 메뉴: 각 항목은 별도 페이지 (페이지 안 섹션 이동은 SectionDock 플로팅 버튼이 담당)
export const NAV_PAGES = [
  { key: "calculator", label: "최저가 계산기", href: "/", soon: false },
  { key: "products", label: "여행 상품", href: "/products", soon: false },
  { key: "about", label: "회사 소개", href: "/about", soon: false },
  { key: "community", label: "커뮤니티", href: "/community", soon: true },
] as const;

export type NavPageKey = (typeof NAV_PAGES)[number]["key"];

// 2단계(인하우스) 꺼져 있으면 여행 상품 메뉴 숨김
export const visibleNavPages = () => NAV_PAGES.filter((p) => p.key !== "products" || INHOUSE_ENABLED);

interface Props {
  current?: NavPageKey; // 상단 메뉴에 없는 페이지(개인정보처리방침 등)는 생략
}

export default function SiteHeader({ current }: Props) {
  const pages = visibleNavPages();
  const linkClass = (active: boolean) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
      active ? "bg-brand-tint text-brand-tint-ink" : "text-ink-sub hover:bg-surface-alt hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-white/95 backdrop-blur">
      <HeaderHeightVar />
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-full">
          <span aria-hidden className="grid size-8 place-items-center rounded-full bg-brand text-white">
            <Calculator className="size-4" strokeWidth={2.5} />
          </span>
          <span className="text-lg font-black tracking-tight text-ink">{SITE_NAME}</span>
          <span className="hidden whitespace-nowrap border-l border-line pl-2 text-sm font-semibold text-ink-sub lg:inline">
            {SITE_TAGLINE}
          </span>
        </Link>

        <nav aria-label="주요 메뉴" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {pages.map((p) => (
              <li key={p.key}>
                <Link
                  href={p.href}
                  aria-current={current === p.key ? "page" : undefined}
                  className={linkClass(current === p.key)}
                >
                  {p.label}
                  {p.soon && (
                    <span className="ml-1 rounded-full bg-surface-alt px-1.5 py-0.5 text-[10px] font-bold text-ink-sub">
                      준비 중
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ContactMenu />
          {INHOUSE_ENABLED && !isPlaceholderUrl(INHOUSE_LINKS.quote) && (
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
      </div>

      {/* 모바일: 메뉴를 숨기지 않고 균등 칸으로 제공 */}
      <nav aria-label="주요 메뉴 (모바일)" className="border-t border-line-soft md:hidden">
        <ul
          className="mx-auto grid max-w-6xl gap-1 px-2 py-1"
          style={{
            gridTemplateColumns: `repeat(${pages.length}, minmax(0, 1fr))`,
          }}
        >
          {pages.map((p) => (
            <li key={p.key}>
              <Link
                href={p.href}
                aria-current={current === p.key ? "page" : undefined}
                className={`block break-keep rounded-full px-1 py-2 text-center text-[13px] font-semibold transition ${
                  current === p.key ? "bg-brand-tint text-brand-tint-ink" : "text-ink-sub hover:bg-surface-alt hover:text-ink"
                }`}
              >
                {p.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
