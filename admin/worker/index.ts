// 새로트래블 어드민 Worker — admin.serotravel.co.kr 전용
// 모든 요청(화면 파일 포함)이 이 Worker를 먼저 거침: 로그인 검증 → API 처리 또는 화면 파일 응답
import { Hono } from "hono";
import {
  CONTENT_KINDS,
  KIND_SCHEMAS,
  crossCheck,
  formatZodError,
  type ContentBundle,
  type ContentKind,
} from "../shared/schema";
import { AuthError, authenticate, isSameOrigin } from "./auth";
import {
  audit,
  contentFiles,
  ensureSeeded,
  getPublishSnapshot,
  lastPublish,
  listAudit,
  listPublishes,
  loadBundle,
  recordPublish,
  saveKind,
  summarizeChanges,
} from "./content";
import { GitHubError, commitFiles } from "./github";
import type { Env } from "./env";

type App = { Bindings: Env; Variables: { email: string } };
const app = new Hono<App>();

// ── 보안 응답 헤더 (모든 응답) ───────────────────────────────────────────
const SECURITY_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000",
  "Content-Security-Policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
    "font-src 'self' https://cdn.jsdelivr.net data:",
    "img-src 'self' https: data: blob:",
    "connect-src 'self'",
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; "),
};

app.use("*", async (c, next) => {
  await next();
  const res = new Response(c.res.body, c.res);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  if (c.req.path.startsWith("/api/")) res.headers.set("Cache-Control", "no-store");
  c.res = res;
});

// ── 로그인 검증 (화면 파일까지 전부) ─────────────────────────────────────
app.use("*", async (c, next) => {
  try {
    c.set("email", await authenticate(c.req.raw, c.env));
  } catch (e) {
    if (e instanceof AuthError) {
      return c.req.path.startsWith("/api/") ? c.json({ error: e.message }, e.status) : c.text(e.message, e.status);
    }
    throw e;
  }
  await next();
});

// ── API 공통: 요청 위조 차단 + 최초 데이터 준비 ─────────────────────────
app.use("/api/*", async (c, next) => {
  if (c.req.method !== "GET" && c.req.method !== "HEAD" && !isSameOrigin(c.req.raw, c.env)) {
    return c.json({ error: "허용되지 않은 요청이에요" }, 403);
  }
  await ensureSeeded(c.env);
  await next();
});

const isKind = (k: string): k is ContentKind => (CONTENT_KINDS as readonly string[]).includes(k);

app.get("/api/me", (c) => c.json({ email: c.get("email") }));

app.get("/api/content", async (c) => {
  const [bundle, last] = await Promise.all([loadBundle(c.env), lastPublish(c.env)]);
  return c.json({
    bundle,
    changes: summarizeChanges(last?.snapshot ?? null, bundle),
    lastPublish: last && { id: last.id, created_at: last.created_at, email: last.email, commit_sha: last.commit_sha, summary: last.summary },
    repo: c.env.GITHUB_REPO ?? null,
    mediaReady: Boolean(c.env.MEDIA_BASE_URL),
  });
});

// 문서 하나 저장 (초안). 형식 검증 + 다른 문서와의 규칙 확인 후 저장
app.put("/api/content/:kind", async (c) => {
  const kind = c.req.param("kind");
  if (!isKind(kind)) return c.json({ error: "알 수 없는 항목이에요" }, 404);
  const body = await c.req.json().catch(() => undefined);
  const parsed = KIND_SCHEMAS[kind].safeParse(body);
  if (!parsed.success) return c.json({ error: "입력값을 확인하세요", details: formatZodError(parsed.error) }, 400);

  const current = await loadBundle(c.env);
  const next = { ...current, [kind]: parsed.data } as ContentBundle;
  const ruleErrors = crossCheck(next);
  if (ruleErrors.length) return c.json({ error: "저장할 수 없어요", details: ruleErrors }, 400);

  await saveKind(c.env, kind, parsed.data);
  const changes = summarizeChanges({ ...next, [kind]: current[kind] } as ContentBundle, next).flatMap((s) => s.items);
  await audit(c.env, c.get("email"), "save", kind, changes.join(", ").slice(0, 1000) || "변경 없음");
  return c.json({ ok: true });
});

// ── 이미지 업로드 (R2) ───────────────────────────────────────────────────
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function sniffImage(bytes: Uint8Array): { ext: string; type: string } | null {
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", type: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", type: "image/png" };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { ext: "gif", type: "image/gif" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return { ext: "webp", type: "image/webp" };
  return null;
}

app.post("/api/media", async (c) => {
  if (!c.env.MEDIA_BASE_URL) return c.json({ error: "이미지 저장소 주소(MEDIA_BASE_URL)가 설정되지 않았어요" }, 503);
  const form = await c.req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return c.json({ error: "파일이 없어요" }, 400);
  if (file.size > MAX_IMAGE_BYTES) return c.json({ error: "5MB 이하 이미지만 올릴 수 있어요" }, 400);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes); // 확장자·브라우저가 보낸 형식이 아니라 실제 파일 내용으로 판별
  if (!kind) return c.json({ error: "JPG·PNG·WEBP·GIF 이미지만 올릴 수 있어요" }, 400);

  const d = new Date();
  const key = `products/${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${crypto.randomUUID()}.${kind.ext}`;
  await c.env.MEDIA.put(key, bytes, { httpMetadata: { contentType: kind.type, cacheControl: "public, max-age=31536000, immutable" } });
  const url = `${c.env.MEDIA_BASE_URL.replace(/\/$/, "")}/${key}`;
  await audit(c.env, c.get("email"), "upload", key, `${file.name} (${Math.round(file.size / 1024)}KB)`);
  return c.json({ url });
});

// ── 게시 ────────────────────────────────────────────────────────────────
app.post("/api/publish", async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as { message?: unknown };
  const note = typeof body.message === "string" ? body.message.trim().slice(0, 200) : "";
  const bundle = await loadBundle(c.env);

  // 게시 직전 전체 재검증 (공개 사이트 빌드가 깨지지 않도록)
  const errors: string[] = [];
  for (const kind of CONTENT_KINDS) {
    const r = KIND_SCHEMAS[kind].safeParse(bundle[kind]);
    if (!r.success) errors.push(...formatZodError(r.error, `${kind}.`));
  }
  errors.push(...crossCheck(bundle));
  if (errors.length) return c.json({ error: "게시할 수 없어요", details: errors }, 400);

  const last = await lastPublish(c.env);
  const changes = summarizeChanges(last?.snapshot ?? null, bundle);
  if (!changes.length) return c.json({ error: "게시할 변경이 없어요" }, 400);
  const summary = note || changes.map((s) => `${s.label} ${s.items.length}건`).join(", ");

  try {
    const sha = await commitFiles(c.env, contentFiles(bundle), `content: 어드민 게시 — ${summary}`);
    await recordPublish(c.env, c.get("email"), sha, summary, bundle);
    await audit(c.env, c.get("email"), "publish", sha, summary);
    return c.json({ ok: true, sha });
  } catch (e) {
    if (e instanceof GitHubError) {
      await audit(c.env, c.get("email"), "publish_failed", null, e.message);
      return c.json({ error: e.message }, 502);
    }
    throw e;
  }
});

app.get("/api/publishes", async (c) => c.json({ items: await listPublishes(c.env), repo: c.env.GITHUB_REPO ?? null }));

// 되돌리기: 과거 게시본을 초안으로 불러옴 (다시 '게시'해야 사이트에 반영)
app.post("/api/publishes/:id/restore", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ error: "잘못된 요청이에요" }, 400);
  const snapshot = await getPublishSnapshot(c.env, id);
  if (!snapshot) return c.json({ error: "게시 이력을 찾을 수 없어요" }, 404);
  for (const kind of CONTENT_KINDS) await saveKind(c.env, kind, snapshot[kind]);
  await audit(c.env, c.get("email"), "restore", `publish#${id}`, "초안으로 불러옴");
  return c.json({ ok: true });
});

app.get("/api/audit", async (c) => c.json({ items: await listAudit(c.env) }));

app.all("/api/*", (c) => c.json({ error: "없는 API예요" }, 404));

// 로컬 개발 전용: 업로드한 이미지를 바로 확인 (배포 환경에서는 R2 사용자 지정 도메인이 제공)
app.get("/__media/*", async (c) => {
  const url = new URL(c.req.url);
  if (!c.env.DEV_AUTH_EMAIL || (url.hostname !== "localhost" && url.hostname !== "127.0.0.1")) return c.notFound();
  const obj = await c.env.MEDIA.get(c.req.path.replace("/__media/", ""));
  if (!obj) return c.notFound();
  return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType ?? "application/octet-stream" } });
});

// ── 화면 파일 (로그인 검증을 통과한 요청만) ──────────────────────────────
app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: "서버 오류가 발생했어요" }, 500);
});

export default app;
