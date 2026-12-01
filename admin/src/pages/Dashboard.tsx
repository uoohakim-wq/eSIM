import { ExternalLink } from "lucide-react";
import { formatDateTime } from "../api";
import { useStore } from "../store";
import { Card, PageHeader } from "../ui";

export default function Dashboard() {
  const { data } = useStore();
  if (!data) return null;
  const { bundle, changes, lastPublish, repo } = data;
  const counts = {
    published: bundle.products.filter((p) => p.status === "published").length,
    draft: bundle.products.filter((p) => p.status === "draft").length,
    hidden: bundle.products.filter((p) => p.status === "hidden").length,
  };

  return (
    <div className="space-y-6">
      <PageHeader title="대시보드" description="수정한 내용은 '게시'를 눌러야 사이트에 반영돼요. 게시 후 2~3분 뒤 사이트가 다시 배포돼요." />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="게시 안 된 변경">
          {changes.length === 0 ? (
            <p className="text-sm text-ink-sub">사이트와 같은 상태예요.</p>
          ) : (
            <>
              <ul className="space-y-3 text-sm">
                {changes.map((c) => (
                  <li key={c.kind}>
                    <p className="font-bold text-ink">{c.label}</p>
                    <ul className="mt-1 list-disc pl-5 text-ink-sub">
                      {c.items.slice(0, 8).map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                      {c.items.length > 8 && <li>외 {c.items.length - 8}건</li>}
                    </ul>
                  </li>
                ))}
              </ul>
              <a href="#/publish" className="mt-4 inline-flex rounded-full bg-brand px-4 py-2 text-sm font-bold text-white hover:bg-brand-hover">
                게시하러 가기
              </a>
            </>
          )}
        </Card>

        <Card title="마지막 게시">
          {lastPublish ? (
            <dl className="space-y-1 text-sm">
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-ink-sub">시각</dt>
                <dd className="text-ink">{formatDateTime(lastPublish.created_at)}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 text-ink-sub">내용</dt>
                <dd className="break-keep text-ink">{lastPublish.summary}</dd>
              </div>
              {lastPublish.commit_sha && repo && (
                <div className="flex gap-2">
                  <dt className="w-16 shrink-0 text-ink-sub">배포</dt>
                  <dd>
                    <a
                      href={`https://github.com/${repo}/commit/${lastPublish.commit_sha}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-brand-deep hover:underline"
                    >
                      커밋 {lastPublish.commit_sha.slice(0, 7)}
                      <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          ) : (
            <p className="text-sm text-ink-sub">아직 게시한 적이 없어요.</p>
          )}
        </Card>

        <Card title="여행 상품">
          <p className="text-sm text-ink">
            공개 {counts.published} · 작성 중 {counts.draft} · 숨김 {counts.hidden}
          </p>
          <p className="mt-1 text-xs text-ink-sub">
            사이트 상품 영역 {bundle.settings.inhouseEnabled ? "노출 중" : "숨김"} · 샘플 표시 {bundle.settings.productsAreSample ? "켜짐" : "꺼짐"}
          </p>
          <a href="#/products" className="mt-3 inline-flex text-sm font-bold text-brand-deep hover:underline">
            상품 관리
          </a>
        </Card>

        <Card title="카테고리 · 커뮤니티">
          <p className="text-sm text-ink">
            상품 카테고리 {bundle.categories.length}개 · 커뮤니티 게시판 {bundle.community.boards.length}개
          </p>
          <div className="mt-3 flex gap-3 text-sm font-bold text-brand-deep">
            <a href="#/categories" className="hover:underline">
              카테고리 관리
            </a>
            <a href="#/community" className="hover:underline">
              게시판 관리
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
}
