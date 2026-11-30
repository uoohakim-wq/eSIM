"use client";

import { useState } from "react";
import { ArrowRight, Eye, Heart } from "lucide-react";
import { COMMUNITY_POSTS, COMMUNITY_TABS, INHOUSE_LINKS, type CommunityTab } from "@/data/siteContent";
import { formatNumber } from "@/lib/format";
import TrackedLink from "@/components/ui/TrackedLink";

export default function CommunitySection() {
  const [tab, setTab] = useState<CommunityTab>("review");
  const posts = COMMUNITY_POSTS.filter((p) => p.tab === tab);

  return (
    <section id="community" aria-labelledby="community-title" className="bg-surface-alt">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="community-title" className="text-3xl font-black tracking-tight text-ink sm:text-4xl">
              실제 경비 인증 & 여행 팁
            </h2>
            <p className="mt-3 text-ink-sub">계산기 기준 경비 정리와 도시별 최저가 꿀팁을 모았어요.</p>
          </div>
          <div role="group" aria-label="게시글 분류" className="flex flex-wrap gap-2">
            {COMMUNITY_TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(t.key)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? "border-brand bg-brand font-bold text-white"
                      : "border-line bg-white font-semibold text-ink-sub hover:border-brand hover:text-ink"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {posts.length > 0 ? (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.id}>
                <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-6 shadow-xl shadow-black/5">
                  {post.isExample && (
                    <span className="mb-3 self-start rounded-full border border-line px-2.5 py-0.5 text-xs font-bold text-ink-sub">
                      예시 게시글
                    </span>
                  )}
                  <h3 className="break-keep text-lg font-bold leading-snug text-ink">{post.title}</h3>
                  <div className="mt-3 space-y-2 break-keep text-sm leading-relaxed text-ink-sub">
                    {post.body.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <li key={tag} className="rounded-full bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand-tint-ink">
                        {tag}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-5 text-xs text-ink-sub">
                    <span className="font-semibold text-ink">{post.author}</span>
                    <time dateTime={post.date}>{post.date}</time>
                    {post.views !== undefined && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="size-3.5" aria-hidden />
                        <span className="sr-only">조회수</span>
                        {formatNumber(post.views)}
                      </span>
                    )}
                    {post.likes !== undefined && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Heart className="size-3.5" aria-hidden />
                        <span className="sr-only">좋아요</span>
                        {formatNumber(post.likes)}
                      </span>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center text-ink-sub">
            아직 게시글이 없어요.
          </p>
        )}

        <div className="mt-10 flex justify-center">
          <TrackedLink
            href={INHOUSE_LINKS.community}
            target="_blank"
            rel="noopener noreferrer"
            event="inhouse_click"
            eventParams={{ type: "community" }}
            className="inline-flex items-center gap-2 rounded-full border-2 border-brand px-6 py-3 font-bold text-brand-deep transition hover:bg-brand hover:text-white"
          >
            커뮤니티 전체 보기
            <ArrowRight className="size-4" aria-hidden />
          </TrackedLink>
        </div>
      </div>
    </section>
  );
}
