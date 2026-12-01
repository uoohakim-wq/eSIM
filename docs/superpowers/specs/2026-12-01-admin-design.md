# 새로트래블 어드민 설계 (2026-12-01)

## 목적
여행 상품 카테고리와 상품 세부 내용, 그리고 향후 커뮤니티 카테고리를 코드 수정 없이 직접 관리한다.
수정 결과를 게시 전에 실제 사이트와 같은 화면으로 미리 보고, 게시 버튼으로 사이트에 반영한다.

## 확정된 결정 (사용자)
- **반영 방식:** 게시 버튼 → 사이트 재배포(2~3분). 공개 사이트는 지금처럼 정적 페이지를 유지한다(SEO·속도).
- **로그인:** Cloudflare Access (이메일 일회용 코드 또는 구글). 로그인 전에는 어드민 화면 자체가 열리지 않는다.
- **사용자:** 1명, 전체 권한. 역할 구분 없음(나중에 추가 가능한 구조만 유지).
- **진입 단절:** 공개 사이트에 어드민 링크 없음. 별도 주소 `admin.serotravel.co.kr`. 검색 노출 차단.

## 목표 / 비목표 / 실패 기준
- 목표: 상품·카테고리·커뮤니티 게시판 설정·사이트 설정 CRUD, 이미지 업로드, 미리보기, 게시, 게시 이력·되돌리기, 수정 기록.
- 비목표(이번 범위 밖): 커뮤니티 글·댓글 기능 자체, 회원가입, 결제, 예약 관리, 다중 사용자 권한.
- 실패 기준: 어드민이 공개 사이트에서 발견·접근 가능 / 게시가 공개 사이트를 깨뜨림(빌드 실패 시 기존 사이트 유지돼야 함) / 비용 발생.

## 구조
```
[관리자 브라우저]
   │  admin.serotravel.co.kr  ← Cloudflare Access (엣지에서 로그인 강제)
   ▼
[어드민 Worker: esim-admin]  (workers.dev·미리보기 주소 비활성화 → Access 우회 경로 없음)
   ├─ React 화면 (정적 자산)  ── 미리보기: 공개 사이트 상품 컴포넌트를 그대로 가져와 초안 데이터로 렌더
   ├─ /api/*  ── Access JWT 검증 + 허용 이메일 확인 → D1 읽기/쓰기, R2 업로드
   └─ 게시: 콘텐츠 JSON을 GitHub 저장소에 커밋 (GitHub API, 저장소 한정 토큰)
                     │
                     ▼  (기존 자동 배포)
[공개 사이트 Worker: esim]  serotravel.co.kr — 빌드 시 src/data/content/*.json을 읽어 정적 페이지 생성
[R2 버킷: 이미지]  media.serotravel.co.kr 로 공개 제공
```

## 데이터 (D1)
- `categories`: id(slug), name, sort_order, visible, updated_at — 여행 상품 지역 카테고리(현재 일본·동남아·유럽·미주·국내)
- `products`: id(slug), category_id, status(draft|published|hidden), data(JSON: 현재 InhouseProduct 필드 전부), sort_order, updated_at
- `community_boards`: id(slug), name, description, sort_order, visible, write_policy(향후), updated_at
- `settings`: key/value — 인하우스 노출 on/off, 샘플 여부, 출발 기간·성수기, 사업자 정보·문의 채널
- `publishes`: id, created_at, commit_sha, summary(변경 요약), snapshot(JSON) — 게시 이력·되돌리기
- `audit_log`: id, at, email, action, target, diff 요약
- 최초 1회: 현재 `src/data/products.ts`의 샘플 7개·카테고리·설정을 D1로 옮겨 넣는다(시드).

## 게시 흐름
1. 어드민에서 수정 → D1에 저장(초안). 공개 사이트는 그대로.
2. 미리보기: 초안 데이터로 상품 목록·상세를 PC/모바일 폭으로 렌더.
3. 게시: 변경 요약 확인 → `src/data/content/{products,categories,community,settings}.json` 커밋 → 자동 재배포.
   - 저장 전 서버에서 형식 검증(필수 값, 가격 숫자, slug 형식, 이미지 주소). 검증 실패 시 게시 거부.
   - 빌드가 실패하면 Cloudflare는 기존 배포를 유지(공개 사이트 안 깨짐). 게시 이력에서 커밋 상태 확인 링크 제공.
4. 되돌리기: 이전 게시 스냅샷을 초안으로 불러온 뒤 다시 게시.

## 공개 사이트 변경
- `products.ts`의 상품 배열·지역·설정 값을 `src/data/content/*.json`에서 읽도록 분리(타입·함수는 유지).
- 지역(ProductRegion)을 고정 목록 → 콘텐츠 데이터로(카테고리 추가·숨김 가능).
- 커뮤니티 페이지: 게시판 목록 설정을 읽을 수 있게 준비(글 기능은 범위 밖, "준비 중" 유지).

## 보안
- Cloudflare Access: 허용 이메일 1개 정책, 세션 유효기간 설정(예: 24시간).
- Worker에서 매 API 요청마다 `Cf-Access-Jwt-Assertion` 서명·aud·만료 검증 + 이메일 허용 목록 재확인(Access 설정 실수 대비 이중 잠금).
- `workers_dev: false`, `preview_urls: false` → Access를 거치지 않는 접근 주소 제거.
- 변경 요청(POST/PUT/DELETE)은 Origin 헤더가 어드민 주소일 때만 허용(CSRF 차단).
- 응답 헤더: `X-Robots-Tag: noindex`, CSP, `X-Frame-Options: DENY`, `Referrer-Policy`.
- 이미지 업로드: 이미지 형식·5MB 제한, 파일명은 서버가 생성.
- GitHub 토큰: 이 저장소의 contents 쓰기만 허용된 fine-grained 토큰, Worker 비밀값으로만 보관(코드·채팅에 노출 금지).
- 모든 저장·게시·되돌리기는 수정 기록(audit_log)에 남김.

## 어드민 화면
- 대시보드: 게시 안 된 변경 수, 마지막 게시 시각·상태, 바로가기.
- 여행 상품: 목록(카테고리·상태 필터, 순서 변경, 복제), 편집 폼(기본 정보·이미지·일정·포함/불포함·가격 규칙), 미리보기(PC/모바일).
- 카테고리: 추가·이름 변경·순서·숨김(상품이 있는 카테고리 삭제 금지).
- 커뮤니티: 게시판 추가·순서·숨김·설명.
- 사이트 설정: 상품 영역 노출, 샘플 표시, 출발 기간·성수기, 사업자 정보·문의 채널.
- 게시: 변경 요약 → 게시 / 게시 이력 / 되돌리기.
- 수정 기록: 시간·항목·작업.

## 사용자가 직접 해야 하는 일 (인증·결제 관련이라 대신 할 수 없음)
1. `npx wrangler login` (Cloudflare 계정 연결)
2. Cloudflare Zero Trust 팀 생성(무료) → Access 애플리케이션 `admin.serotravel.co.kr` + 허용 이메일 정책
3. GitHub fine-grained 토큰 생성(이 저장소 Contents: Read and write) → `npx wrangler secret put GITHUB_TOKEN`
4. R2 활성화(무료 한도 내, 결제수단 등록이 요구될 수 있음)

## 구현 순서
1. 공개 사이트 콘텐츠 분리(JSON) — 화면 변화 없음 확인 후 배포
2. 어드민 Worker 골격 + Access JWT 검증 + D1 스키마·시드
3. 상품·카테고리 CRUD + 이미지 업로드
4. 미리보기
5. 게시·이력·되돌리기 (GitHub 커밋)
6. 커뮤니티 게시판·사이트 설정·수정 기록
7. 보안 점검(Access 우회 경로, 헤더, 검증) 후 배포
