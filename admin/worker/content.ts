// D1 저장소: 초안 콘텐츠(content) · 게시 이력(publishes) · 수정 기록(audit_log)
import seedProducts from "../../src/data/content/products.json";
import seedCategories from "../../src/data/content/categories.json";
import seedCommunity from "../../src/data/content/community.json";
import seedSettings from "../../src/data/content/settings.json";
import { CONTENT_KINDS, KIND_LABELS, type ContentBundle, type ContentKind } from "../shared/schema";
import type { Env } from "./env";

const now = () => new Date().toISOString();

export async function ensureSeeded(env: Env): Promise<void> {
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM content").first<{ n: number }>();
  if (row && row.n > 0) return;
  // 최초 1회: 현재 공개 사이트의 콘텐츠를 초안으로 넣고, 비교 기준이 될 게시 이력도 함께 남김
  const seed = {
    products: seedProducts,
    categories: seedCategories,
    community: seedCommunity,
    settings: seedSettings,
  } as unknown as ContentBundle;
  const at = now();
  await env.DB.batch([
    ...CONTENT_KINDS.map((kind) =>
      env.DB.prepare("INSERT OR IGNORE INTO content (kind, data, updated_at) VALUES (?, ?, ?)").bind(kind, JSON.stringify(seed[kind]), at),
    ),
    // 첫 접속 때 요청이 동시에 와도 기준 이력은 1건만
    env.DB.prepare(
      "INSERT INTO publishes (created_at, email, commit_sha, summary, snapshot) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM publishes)",
    ).bind(at, "system", null, "초기 데이터 (기존 사이트 내용)", JSON.stringify(seed)),
  ]);
}

export async function loadBundle(env: Env): Promise<ContentBundle> {
  const { results } = await env.DB.prepare("SELECT kind, data FROM content").all<{ kind: ContentKind; data: string }>();
  const bundle = {} as Record<ContentKind, unknown>;
  for (const r of results) bundle[r.kind] = JSON.parse(r.data);
  return bundle as unknown as ContentBundle;
}

export async function saveKind(env: Env, kind: ContentKind, data: unknown): Promise<void> {
  await env.DB.prepare("UPDATE content SET data = ?, updated_at = ? WHERE kind = ?").bind(JSON.stringify(data), now(), kind).run();
}

export interface PublishRow {
  id: number;
  created_at: string;
  email: string;
  commit_sha: string | null;
  summary: string;
}

export async function lastPublish(env: Env): Promise<(PublishRow & { snapshot: ContentBundle }) | null> {
  const row = await env.DB.prepare("SELECT * FROM publishes ORDER BY id DESC LIMIT 1").first<PublishRow & { snapshot: string }>();
  return row ? { ...row, snapshot: JSON.parse(row.snapshot) as ContentBundle } : null;
}

export async function listPublishes(env: Env): Promise<PublishRow[]> {
  const { results } = await env.DB.prepare(
    "SELECT id, created_at, email, commit_sha, summary FROM publishes ORDER BY id DESC LIMIT 50",
  ).all<PublishRow>();
  return results;
}

export async function getPublishSnapshot(env: Env, id: number): Promise<ContentBundle | null> {
  const row = await env.DB.prepare("SELECT snapshot FROM publishes WHERE id = ?").bind(id).first<{ snapshot: string }>();
  return row ? (JSON.parse(row.snapshot) as ContentBundle) : null;
}

export async function recordPublish(env: Env, email: string, commitSha: string, summary: string, bundle: ContentBundle) {
  await env.DB.prepare("INSERT INTO publishes (created_at, email, commit_sha, summary, snapshot) VALUES (?, ?, ?, ?, ?)")
    .bind(now(), email, commitSha, summary, JSON.stringify(bundle))
    .run();
}

export async function audit(env: Env, email: string, action: string, target: string | null, detail: string | null) {
  await env.DB.prepare("INSERT INTO audit_log (at, email, action, target, detail) VALUES (?, ?, ?, ?, ?)")
    .bind(now(), email, action, target, detail)
    .run();
}

export async function listAudit(env: Env, limit = 200) {
  const { results } = await env.DB.prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?").bind(limit).all();
  return results;
}

// ── 변경 요약 (마지막 게시 대비) ─────────────────────────────────────────
export interface ChangeSummary {
  kind: ContentKind;
  label: string;
  items: string[];
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function diffById<T extends { id: string }>(before: T[], after: T[], name: (x: T) => string): string[] {
  const items: string[] = [];
  const beforeMap = new Map(before.map((x) => [x.id, x]));
  const afterMap = new Map(after.map((x) => [x.id, x]));
  for (const x of after) {
    const prev = beforeMap.get(x.id);
    if (!prev) items.push(`추가: ${name(x)}`);
    else if (!same(prev, x)) items.push(`수정: ${name(x)}`);
  }
  for (const x of before) if (!afterMap.has(x.id)) items.push(`삭제: ${name(x)}`);
  return items;
}

export function summarizeChanges(before: ContentBundle | null, after: ContentBundle): ChangeSummary[] {
  if (!before) return CONTENT_KINDS.map((kind) => ({ kind, label: KIND_LABELS[kind], items: ["전체 (첫 게시)"] }));
  const out: ChangeSummary[] = [];
  const products = diffById(before.products, after.products, (p) => p.title || p.id);
  if (products.length) out.push({ kind: "products", label: KIND_LABELS.products, items: products });
  const categories = diffById(before.categories, after.categories, (c) => c.name);
  if (!categories.length && !same(before.categories, after.categories)) categories.push("순서 변경");
  if (categories.length) out.push({ kind: "categories", label: KIND_LABELS.categories, items: categories });
  const boards = diffById(before.community.boards, after.community.boards, (b) => b.name);
  if (!boards.length && !same(before.community, after.community)) boards.push("순서 변경");
  if (boards.length) out.push({ kind: "community", label: KIND_LABELS.community, items: boards });
  if (!same(before.settings, after.settings)) out.push({ kind: "settings", label: KIND_LABELS.settings, items: ["설정 변경"] });
  return out;
}

// 게시 파일: 공개 사이트가 읽는 형식 그대로 (상품은 순서대로 정렬)
export function contentFiles(bundle: ContentBundle) {
  const json = (data: unknown) => JSON.stringify(data, null, 2) + "\n";
  const products = [...bundle.products].sort((a, b) => a.sortOrder - b.sortOrder);
  return [
    { path: "src/data/content/products.json", content: json(products) },
    { path: "src/data/content/categories.json", content: json([...bundle.categories].sort((a, b) => a.sortOrder - b.sortOrder)) },
    { path: "src/data/content/community.json", content: json(bundle.community) },
    { path: "src/data/content/settings.json", content: json(bundle.settings) },
  ];
}
