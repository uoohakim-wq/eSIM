// Cloudflare Access 로그인 검증 (이중 잠금)
// 1) Access가 엣지에서 로그인을 강제하고, 통과한 요청에 서명된 JWT(Cf-Access-Jwt-Assertion)를 붙여 보냄
// 2) 여기서 그 JWT의 서명·발급자·대상(aud)·만료를 다시 검증하고, 허용 이메일 목록과 대조
// 설정 값이 없으면 모든 요청을 거부(fail closed)
import { createRemoteJWKSet, jwtVerify } from "jose";
import type { Env } from "./env";

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function getJwks(teamDomain: string) {
  let jwks = jwksCache.get(teamDomain);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${teamDomain}/cdn-cgi/access/certs`));
    jwksCache.set(teamDomain, jwks);
  }
  return jwks;
}

export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403 | 503,
  ) {
    super(message);
  }
}

const allowedEmails = (env: Env) =>
  new Set(
    (env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );

const isLocalHost = (url: URL) => url.hostname === "localhost" || url.hostname === "127.0.0.1";

export async function authenticate(request: Request, env: Env): Promise<string> {
  const url = new URL(request.url);

  // 로컬 개발 전용 우회: .dev.vars에만 값을 두고, localhost 요청일 때만 동작 (배포 환경에서는 절대 통과 못 함)
  if (env.DEV_AUTH_EMAIL && isLocalHost(url)) return env.DEV_AUTH_EMAIL.toLowerCase();

  const teamDomain = env.ACCESS_TEAM_DOMAIN?.replace(/\/$/, "");
  if (!teamDomain || !env.ACCESS_AUD || allowedEmails(env).size === 0) {
    throw new AuthError("어드민 인증 설정이 비어 있어요 (ACCESS_TEAM_DOMAIN·ACCESS_AUD·ADMIN_EMAILS)", 503);
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) throw new AuthError("로그인이 필요해요", 401);

  let email: unknown;
  try {
    const { payload } = await jwtVerify(token, getJwks(teamDomain), {
      issuer: teamDomain,
      audience: env.ACCESS_AUD,
    });
    email = payload.email;
  } catch {
    throw new AuthError("로그인 정보가 올바르지 않거나 만료됐어요", 401);
  }

  if (typeof email !== "string" || !allowedEmails(env).has(email.toLowerCase())) {
    throw new AuthError("접근 권한이 없는 계정이에요", 403);
  }
  return email.toLowerCase();
}

// 변경 요청(POST·PUT·PATCH·DELETE)은 어드민 화면에서 보낸 것만 허용 (다른 사이트를 통한 요청 위조 차단)
export function isSameOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get("Origin");
  if (origin === null) return false;
  const url = new URL(request.url);
  if (origin === url.origin) return true;
  // 로컬 개발(wrangler dev)은 Origin 헤더의 포트를 떼고 전달 → localhost 우회 모드에서만 호스트 이름으로 비교
  try {
    return Boolean(env.DEV_AUTH_EMAIL) && isLocalHost(url) && new URL(origin).hostname === url.hostname;
  } catch {
    return false;
  }
}
