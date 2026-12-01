// 게시: 콘텐츠 JSON 여러 개를 GitHub 저장소에 커밋 1개로 올림 (Git Data API)
// 공개 사이트는 main 브랜치 push 시 자동 배포됨
import type { Env } from "./env";

interface CommitFile {
  path: string;
  content: string;
}

export class GitHubError extends Error {}

async function gh<T>(env: Env, path: string, init: RequestInit = {}): Promise<{ status: number; data: T }> {
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "serotravel-admin",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { status: res.status, data };
}

export async function commitFiles(env: Env, files: CommitFile[], message: string): Promise<string> {
  if (!env.GITHUB_REPO || !env.GITHUB_TOKEN) throw new GitHubError("GitHub 게시 설정(GITHUB_REPO·GITHUB_TOKEN)이 비어 있어요");
  const branch = env.GITHUB_BRANCH || "main";

  // 가격 자동 갱신 봇 커밋과 겹치면 브랜치가 앞서 나가 실패할 수 있음 → 최신 상태로 다시 시도
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await gh<{ object?: { sha: string } }>(env, `/git/ref/heads/${branch}`);
    if (ref.status !== 200 || !ref.data.object) throw new GitHubError(`브랜치 정보를 읽지 못했어요 (${ref.status})`);
    const headSha = ref.data.object.sha;

    const head = await gh<{ tree?: { sha: string } }>(env, `/git/commits/${headSha}`);
    if (head.status !== 200 || !head.data.tree) throw new GitHubError(`최근 커밋을 읽지 못했어요 (${head.status})`);

    const tree = await gh<{ sha?: string }>(env, "/git/trees", {
      method: "POST",
      body: JSON.stringify({
        base_tree: head.data.tree.sha,
        tree: files.map((f) => ({ path: f.path, mode: "100644", type: "blob", content: f.content })),
      }),
    });
    if (tree.status !== 201 || !tree.data.sha) throw new GitHubError(`파일 묶음을 만들지 못했어요 (${tree.status})`);

    const commit = await gh<{ sha?: string }>(env, "/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: tree.data.sha, parents: [headSha] }),
    });
    if (commit.status !== 201 || !commit.data.sha) throw new GitHubError(`커밋을 만들지 못했어요 (${commit.status})`);

    const update = await gh(env, `/git/refs/heads/${branch}`, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.data.sha, force: false }),
    });
    if (update.status === 200) return commit.data.sha;
    if (update.status !== 422) throw new GitHubError(`브랜치를 갱신하지 못했어요 (${update.status})`);
  }
  throw new GitHubError("다른 커밋과 겹쳐 게시하지 못했어요. 잠시 뒤 다시 시도하세요");
}
