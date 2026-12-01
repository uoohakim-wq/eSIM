// 어드민 API 호출 (같은 주소, 로그인 쿠키는 브라우저가 자동으로 보냄)
import type { ContentBundle, ContentKind } from "../shared/schema";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly details: string[] = [],
    readonly status = 0,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, { credentials: "same-origin", ...init });
  const data = (await res.json().catch(() => ({}))) as { error?: string; details?: string[] } & T;
  if (!res.ok) {
    // Access 로그인 세션 만료 → 새로고침하면 로그인 화면으로 이동
    if (res.status === 401) throw new ApiError("로그인이 만료됐어요. 새로고침해서 다시 로그인하세요.", [], 401);
    throw new ApiError(data.error ?? `요청 실패 (${res.status})`, data.details ?? [], res.status);
  }
  return data;
}

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export interface ChangeSummary {
  kind: ContentKind;
  label: string;
  items: string[];
}

export interface PublishRow {
  id: number;
  created_at: string;
  email: string;
  commit_sha: string | null;
  summary: string;
}

export interface ContentResponse {
  bundle: ContentBundle;
  changes: ChangeSummary[];
  lastPublish: PublishRow | null;
  repo: string | null;
  mediaReady: boolean;
}

export interface AuditRow {
  id: number;
  at: string;
  email: string;
  action: string;
  target: string | null;
  detail: string | null;
}

export const api = {
  me: () => request<{ email: string }>("/api/me"),
  content: () => request<ContentResponse>("/api/content"),
  save: <K extends ContentKind>(kind: K, data: ContentBundle[K]) => request<{ ok: true }>(`/api/content/${kind}`, json("PUT", data)),
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return request<{ url: string }>("/api/media", { method: "POST", body: form });
  },
  publish: (message: string) => request<{ ok: true; sha: string }>("/api/publish", json("POST", { message })),
  publishes: () => request<{ items: PublishRow[]; repo: string | null }>("/api/publishes"),
  restore: (id: number) => request<{ ok: true }>(`/api/publishes/${id}/restore`, json("POST", {})),
  audit: () => request<{ items: AuditRow[] }>("/api/audit"),
};

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
