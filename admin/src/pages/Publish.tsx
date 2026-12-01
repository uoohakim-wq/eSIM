import { useCallback, useEffect, useState } from "react";
import { ExternalLink, Send } from "lucide-react";
import { api, formatDateTime, type PublishRow } from "../api";
import { useStore } from "../store";
import { Button, Card, ConfirmButton, ErrorBox, INPUT_CLASS, PageHeader } from "../ui";

export default function Publish() {
  const { data, reload } = useStore();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<PublishRow[]>([]);
  const [repo, setRepo] = useState<string | null>(null);

  const loadHistory = useCallback(async () => {
    try {
      const r = await api.publishes();
      setHistory(r.items);
      setRepo(r.repo);
    } catch (e) {
      setError(e);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  if (!data) return null;
  const { changes } = data;

  const publish = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const r = await api.publish(message);
      setResult(r.sha);
      setMessage("");
      await Promise.all([reload(), loadHistory()]);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const restore = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      await api.restore(id);
      await reload();
      setResult(null);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  const commitLink = (sha: string) =>
    repo ? (
      <a
        href={`https://github.com/${repo}/commit/${sha}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-brand-deep hover:underline"
      >
        {sha.slice(0, 7)}
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    ) : (
      sha.slice(0, 7)
    );

  return (
    <div className="space-y-6">
      <PageHeader title="게시" description="게시하면 사이트가 다시 배포돼 2~3분 뒤 반영돼요. 배포가 실패하면 기존 사이트가 그대로 유지돼요." />
      <ErrorBox error={error} />
      {result && (
        <div role="status" className="rounded-xl border border-brand bg-brand-tint p-4 text-sm text-brand-tint-ink">
          게시했어요 (커밋 {commitLink(result)}). 2~3분 뒤 serotravel.co.kr에서 확인하세요.
        </div>
      )}

      <Card title="게시할 변경">
        {changes.length === 0 ? (
          <p className="text-sm text-ink-sub">사이트와 같은 상태예요. 게시할 변경이 없어요.</p>
        ) : (
          <>
            <ul className="space-y-3 text-sm">
              {changes.map((c) => (
                <li key={c.kind}>
                  <p className="font-bold text-ink">{c.label}</p>
                  <ul className="mt-1 list-disc pl-5 text-ink-sub">
                    {c.items.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-end gap-2">
              <label className="min-w-64 flex-1 text-sm font-semibold text-ink">
                게시 메모 (선택)
                <input className={`${INPUT_CLASS} mt-1`} value={message} maxLength={200} placeholder="예: 겨울 시즌 상품 가격 조정" onChange={(e) => setMessage(e.target.value)} />
              </label>
              <Button variant="primary" disabled={busy} onClick={() => void publish()}>
                <Send className="size-4" aria-hidden />
                {busy ? "게시 중…" : "사이트에 게시"}
              </Button>
            </div>
          </>
        )}
      </Card>

      <Card title="게시 이력">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-xs text-ink-sub">
              <tr>
                <th className="py-2 pr-3 font-semibold">시각</th>
                <th className="py-2 pr-3 font-semibold">내용</th>
                <th className="py-2 pr-3 font-semibold">커밋</th>
                <th className="py-2 font-semibold">되돌리기</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-2 pr-3 tabular-nums text-ink-sub">{formatDateTime(h.created_at)}</td>
                  <td className="py-2 pr-3 break-keep text-ink">{h.summary}</td>
                  <td className="py-2 pr-3">{h.commit_sha ? commitLink(h.commit_sha) : <span className="text-ink-sub">-</span>}</td>
                  <td className="py-2">
                    <ConfirmButton variant="primary" label="이 상태로" confirmLabel="초안으로 불러오기" disabled={busy} onConfirm={() => void restore(h.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-ink-sub">
          되돌리기는 그 시점 내용을 초안으로 불러와요. 지금 초안은 덮어써지고, 다시 &lsquo;게시&rsquo;해야 사이트에 반영돼요.
        </p>
      </Card>
    </div>
  );
}
