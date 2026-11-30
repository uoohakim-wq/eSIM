import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface Crumb {
  label: string;
  href?: string; // 없으면 현재 페이지
}

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="현재 위치">
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-sub">
        {items.map((item, i) => (
          <li
            key={`${item.label}-${i}`}
            aria-current={item.href ? undefined : "page"}
            className={`flex items-center gap-1 ${item.href ? "" : "font-semibold text-ink"}`}
          >
            {i > 0 && <ChevronRight className="size-4 shrink-0 text-ink-sub" aria-hidden />}
            {item.href ? (
              <Link href={item.href} className="rounded hover:text-ink hover:underline">
                {item.label}
              </Link>
            ) : (
              <span className="break-keep">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
