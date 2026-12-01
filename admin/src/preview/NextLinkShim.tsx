import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | { pathname?: string };
  children?: ReactNode;
  prefetch?: boolean;
  scroll?: boolean;
};

// 미리보기 안의 next/link 대체: 같은 모양의 링크지만 눌러도 이동하지 않음
export default function Link({ href, children, prefetch, scroll, ...anchor }: Props) {
  void prefetch;
  void scroll;
  return (
    <a href={typeof href === "string" ? href : (href.pathname ?? "#")} {...anchor} onClick={(e) => e.preventDefault()}>
      {children}
    </a>
  );
}
