export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  ASSETS: Fetcher;
  // Cloudflare Access: 팀 도메인(예: https://serotravel.cloudflareaccess.com)과 애플리케이션 AUD 태그
  ACCESS_TEAM_DOMAIN?: string;
  ACCESS_AUD?: string;
  // 로그인 허용 이메일 (쉼표로 구분)
  ADMIN_EMAILS?: string;
  // 로컬 개발 전용 (.dev.vars) — localhost에서만 로그인 우회
  DEV_AUTH_EMAIL?: string;
  // 게시: GitHub 저장소(owner/name)·브랜치·토큰(비밀값)
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
  GITHUB_TOKEN?: string;
  // 업로드 이미지 공개 주소 (R2 사용자 지정 도메인)
  MEDIA_BASE_URL?: string;
}
