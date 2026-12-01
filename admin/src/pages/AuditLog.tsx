import { useEffect, useState } from "react";
import { api, formatDateTime, type AuditRow } from "../api";
import { Card, ErrorBox, PageHeader } from "../ui";

const ACTION_LABELS: Record<string, string> = {
  save: "저장",
  upload: "이미지 업로드",
  publish: "게시",
  publish_failed: "게시 실패",
  restore: "되돌리기",
};

const TARGET_LABELS: Record<string, string> = {
  products: "여행 상품",
  categories: "카테고리",
  community: "커뮤니티",
  settings: "사이트 설정",
};

export default function AuditLog() {
  const [items, setItems] = useState<AuditRow[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    api.audit().then((r) => setItems(r.items)).catch(setError);
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader title="수정 기록" description="최근 200건. 누가 언제 무엇을 했는지 남아요." />
      <ErrorBox error={error} />
      <Card>
        {!items ? (
          <p className="text-sm text-ink-sub">불러오는 중…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-ink-sub">아직 기록이 없어요.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="text-xs text-ink-sub">
                <tr>
                  <th className="py-2 pr-3 font-semibold">시각</th>
                  <th className="py-2 pr-3 font-semibold">계정</th>
                  <th className="py-2 pr-3 font-semibold">작업</th>
                  <th className="py-2 font-semibold">내용</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {items.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 tabular-nums text-ink-sub">{formatDateTime(a.at)}</td>
                    <td className="py-2 pr-3 break-all text-ink-sub">{a.email}</td>
                    <td className="py-2 pr-3 font-semibold text-ink">
                      {ACTION_LABELS[a.action] ?? a.action}
                      {a.target && TARGET_LABELS[a.target] && <span className="font-normal text-ink-sub"> · {TARGET_LABELS[a.target]}</span>}
                    </td>
                    <td className="py-2 break-keep text-ink-sub">{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
