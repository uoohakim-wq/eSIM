import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessagesSquare } from "lucide-react";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

export const metadata: Metadata = {
  title: "커뮤니티 (준비 중)",
  alternates: { canonical: "/community" },
  robots: { index: false, follow: true }, // 준비 중 페이지는 검색 제외
};

export default function CommunityPage() {
  return (
    <>
      <SiteHeader current="community" />
      <main className="bg-surface-alt">
        <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center sm:px-6">
          <span className="grid size-16 place-items-center rounded-full bg-brand-tint text-brand-deep">
            <MessagesSquare className="size-8" aria-hidden />
          </span>
          <h1 className="mt-6 text-3xl font-black tracking-tight text-ink sm:text-4xl">커뮤니티는 준비 중이에요</h1>
          <p className="mt-4 break-keep leading-relaxed text-ink-sub">
            여행 경비 후기와 질문을 나눌 수 있는 공간을 준비하고 있어요. 그동안 도시별 실전 팁과 자주 묻는 질문을 먼저 확인해
            보세요.
          </p>
          <Link
            href="/#tips"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-hover"
          >
            여행 팁 & 자주 묻는 질문 보기
            <ArrowRight className="size-5" aria-hidden />
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
