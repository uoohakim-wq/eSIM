# CLAUDE.md — 새로트래블 (serotravel.co.kr)

작업 전에 **docs/HANDOFF.md**를 먼저 읽는다. 구조, 제휴 현황, 정기 갱신, 남은 일이 정리돼 있다.

## 핵심 규칙
- 사용자와는 한국어로 대화한다.
- 커밋·푸시는 사용자가 요청할 때만 한다. push 전에 `git fetch && git rebase origin/main`을 한다(eSIM 가격 봇이 3시간마다 커밋함).
- 공개 저장소다. 토큰·API 키·관리자 이메일 같은 비밀값은 커밋하지 않고 채팅으로도 받지 않는다. Worker 비밀값으로 둔다.
- 사이트에 BM·내부 로직·수집 주기·판매처/요금제 개수를 노출하지 않는다. 제휴·쿠팡 고지 문구는 유지한다.
- 자동 수집은 승인된 eSIM 판매처(GitHub Actions)만 허용한다. CAPTCHA 우회, 비공개 API 호출, 반복 자동 조회는 하지 않는다.
- 가격은 공식 출처에서 확인한 값만 쓰고, 확인일을 함께 둔다. 미확인 값은 제외하고 그 사실을 알린다.
- UI를 바꾸면 모바일(360~390px)과 PC에서 실제로 렌더링해 확인한다.

## 자주 쓰는 명령
- 사이트: `npm run build`, `npx tsc --noEmit -p .`, `npx eslint`
- 어드민: `npm run admin:check`, `npm run admin:build`, `npm run admin:api`(로컬 8811), `npm run admin:deploy`
- Next.js 16은 학습 데이터와 다를 수 있다. 필요하면 `node_modules/next/dist/docs/`를 확인한다(AGENTS.md 참고).
