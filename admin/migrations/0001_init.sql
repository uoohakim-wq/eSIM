-- 어드민 저장소 (Cloudflare D1)
-- content: 초안 콘텐츠 문서 (products · categories · community · settings), 게시 전까지 공개 사이트에 영향 없음
CREATE TABLE IF NOT EXISTS content (
  kind TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- publishes: 게시 이력 + 그 시점 전체 스냅샷 (되돌리기용)
CREATE TABLE IF NOT EXISTS publishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL,
  email TEXT NOT NULL,
  commit_sha TEXT,
  summary TEXT NOT NULL,
  snapshot TEXT NOT NULL
);

-- audit_log: 누가 언제 무엇을 했는지
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  email TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT,
  detail TEXT
);
CREATE INDEX IF NOT EXISTS idx_audit_at ON audit_log (id DESC);
