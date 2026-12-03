# 새로트래블 작업 인계 문서

마지막 정리: 2026-12-03. 다른 PC나 새 세션에서 이 문서만 읽고 바로 이어서 작업할 수 있게 정리했다.
아래 "새 세션 시작 프롬프트"를 그대로 붙여 넣으면 된다.

---

## 1. 프로젝트 한 줄 요약

**serotravel.co.kr**: 일본 여행 eSIM·포켓 와이파이·렌터카 **가격 비교**(다나와식) 사이트.
- 수익: 제휴 수수료 + Google AdSense. 직접 판매하는 여행 상품은 2단계로, 지금은 샘플만 있다.
- 핵심 가치: **정확한 가격**. 근거 없는 수치·가짜 후기는 넣지 않는다.

## 2. 구조

| 구분 | 내용 |
|---|---|
| 공개 사이트 | Next.js 16 정적 내보내기(`output: "export"`) → Cloudflare Workers 정적 자산 (Worker 이름 `esim`, 루트 `wrangler.jsonc`) |
| 배포 | `main`에 push하면 Cloudflare Workers Builds가 자동 빌드·배포 (`npm run build` → `npx wrangler deploy`) |
| eSIM 가격 자동 갱신 | GitHub Actions `refresh-prices.yml`, 3시간마다 `scripts/refresh-prices.mjs` → `src/data/auto/esim-prices.json` 커밋 (봇 커밋이 자주 올라오므로 push 전 `git fetch && git rebase origin/main`) |
| 어드민 | `admin/` (Worker `esim-admin`, `admin.serotravel.co.kr`). 별도 배포: `npm run admin:deploy` |
| 저장소 | GitHub `uoohakim-wq/eSIM` (**공개 저장소**: 이메일·토큰 등 비밀값 커밋 금지) |

### 주요 폴더
- `src/app` 페이지: `/`, `/[city]/[days]`(5도시 × 일정), `/products`, `/about`, `/privacy`, `/community`(준비 중)
- `src/components`
  - `landing/` 계산기 카드, TripPlanner
  - `compare/` eSIM·와이파이·렌터카 비교, `SearchGate`
  - `products/` 상품 상세, `ProductDetailView`(어드민 미리보기와 공용)
  - `site/` 헤더·푸터·문의 메뉴, `ads/AdSlot`
- `src/data`
  - `content/*.json`: 상품·카테고리·커뮤니티·사이트 설정. **어드민이 게시하면 이 파일이 커밋됨.**
  - `esimPlans.ts`: 수동 eSIM 요금표 + 쿠팡 채널
  - `auto/esim-prices.json`: 자동 수집 가격
  - `japanData.ts`: 도시·대중교통·환율
  - `rentalCompanies.ts`: 렌터카 4사 공식 정가
  - `rentalMarket.ts`: 렌터카 참고 시세
  - `transitPasses.ts`: 도시별 패스 종류
- `src/lib`
  - `rental.ts`: 렌터카 제휴 링크 생성(DiscoverCars·Klook·Trip.com), 회사별 요금 계산
  - `adsense.ts`: 광고 단위 ID
  - `esim.ts`, `calc.ts`, `departures.ts`
- `docs/superpowers/specs/2026-12-01-admin-design.md`: 어드민 설계 문서

## 3. 최저가 계산기 페이지 현재 동작
1. **맨 위 여행 조건 카드:** 여행지, 가는 날·오는 날(달력, 최대 13박 14일), 인원.
   - 그 아래 "eSIM·와이파이", "대중교통·렌터카" **조회하기** 버튼.
2. **조회하기를 누르면** 약 2.2초 "비교 중" 표시와 그 아래 광고 자리가 나오고, 그다음 결과가 펼쳐진다. 광고는 결과 뒤에도 같은 자리에 남는다.
   - 결과는 HTML에 들어 있고 화면에서만 접혀 있다(검색 노출용).
   - `#esim`, `#rental`, `?data=`로 들어오면 기다림 없이 바로 결과를 보여준다.
   - **조건 공유하기:** 카드 아래 버튼. 휴대폰은 기본 공유 창, PC는 주소 복사. 주소 `?city=&days=&start=&people=&data=&telecom=`로 조건을 복원한다(지난 날짜·잘못된 값은 무시).
3. **eSIM 영역**
   - 데이터 선택지: 하루 1GB·2GB·3GB·무제한.
   - 통신망·테더링은 접힌 상세 조건이고, 1~3위는 구매 버튼을 강조한다.
   - 쿠팡 상품이 보일 때는 목록 위에 쿠팡 필수 고지 문구를 띄운다.
   - 2명 이상이고 포켓 와이파이 1대를 나눠 쓰는 게 eSIM 1위보다 싸면 안내 + 전환 버튼. 기기 데이터는 1인 데이터 × 인원(하루 3GB 초과 시 무제한)으로 본다(`sharedDataNeed`).
4. **현지 이동 영역** (위에서부터)
   1. **렌터카 실시간 가격:** 날짜 안내, 대여 장소, 참고 시세(공항별 1일 최저), DiscoverCars·Klook·Trip.com 버튼. Trip.com은 고른 날짜를 채워 연결한다.
   2. 대중교통 vs 렌터카 1인 금액 카드. 렌터카는 **참고 시세(1일 최저 × 대여일)** 기준, 공식 정가는 보조 문구로 표시. 시세가 없는 공항만 공식 정가 → 기존 참고값 순으로 대체.
   3. 렌터카 회사별 공식 정가(참고, 접힘): 오릭스·닛산·닛폰·토요타
   4. 예약 전 체크 4가지 (접힘)
   5. 대중교통·패스 종류 (접힘)
5. **판매처·요금제 개수는 화면에 노출하지 않는다** (사용자 요청).

## 4. 제휴·광고 현황 (ID는 링크에 공개되는 값)
| 대상 | 상태 | 위치 |
|---|---|---|
| DiscoverCars | 승인, 클릭 추적 확인됨. `/ko/{공항}?currency=KRW&a_aid=uoohakim` | `src/lib/rental.ts` |
| Klook | 승인. 도시별 단축 링크 5개(aid 146064, 한국어·KRW 도시 렌터카 페이지) | `src/lib/rental.ts` |
| Trip.com | 승인. Allianceid 11571211 / SID 337444192 / trip_sub3 D21752530로 공항·날짜 딥링크를 직접 생성 | `src/lib/rental.ts` `tripComUrl` |
| Travelpayouts | Airalo·Saily 제휴 링크 | `src/data/esimPlans.ts` |
| 쿠팡 파트너스 | 가입 완료, 최종 승인 대기. 더블랭크 4일 무제한 9,820원 링크. 도시락eSIM 쿠팡 트래블 상품 링크(로컬 소프트뱅크 매일 1·2·3·5GB·무제한, 2~14일. 2~6일은 공식몰과 같은 가격, 7일 이상은 30~80원 쌈 → 동률이면 제휴 채널을 구매 버튼으로). 옵션은 사이드패널 선택이라 옵션별 링크 불가. 링크가 첫 옵션으로 열려 화면에 고를 옵션 이름을 안내. 말톡은 판매자가 파트너스 링크를 막음. 심사용 주소 `/tokyo/4days?data=unlimited#esim` | `esimPlans.ts` (`AUTO_CHANNELS`) |
| AdSense | 사이트 검토 중(준비 중). ads.txt 승인됨. 게시자 ID `ca-pub-3025747717864404` | `src/lib/adsense.ts` |
| AdSense 광고 단위 | **미설정**: 승인 후 `AD_SLOTS.esimSearch`, `AD_SLOTS.rentalSearch`에 data-ad-slot 숫자 입력 | `src/lib/adsense.ts` |
| GA4 | 연결됨 `G-WWRK868RN2`(실시간 이벤트 확인). 이벤트: affiliate_click, compare_search, contact_click, share_click, telecom_switch, inhouse_click | `src/app/layout.tsx`, `src/lib/analytics.ts` |

**확인 필요:** Trip.com 딥링크가 대시보드에서 클릭으로 잡히는지. 사용자가 확인해야 한다.

## 5. 어드민 (admin.serotravel.co.kr)
- **스택:** Hono Worker + React(Vite) SPA, D1 `serotravel-admin`, R2 `serotravel-media`(공개 주소 `media.serotravel.co.kr`).
- **로그인**
  - Cloudflare Access: 팀 `still-queen-09ce`, 정책 "관리자"(이메일 허용 목록).
  - Worker가 요청마다 JWT를 검증하고 `ADMIN_EMAILS`(Worker 비밀값)와 대조한다.
  - workers.dev·미리보기 주소는 막혀 있다.
- **비밀값 (Worker secret, 저장소에 없음):** `GITHUB_TOKEN`(이 저장소 Contents 쓰기 전용), `ADMIN_EMAILS`(쉼표 구분).
- **관리자 추가:** Access 정책 Emails와 `ADMIN_EMAILS` 비밀값 **두 곳 모두**에 넣는다.
  ```
  npx wrangler secret put ADMIN_EMAILS --config admin/wrangler.jsonc
  ```
- **기능:** 대시보드, 여행 상품(목록에서 상태 바로 변경·편집·복제·순서·이미지 업로드·일차별 세부 일정 시간+항목), 카테고리, 커뮤니티 게시판, 사이트 설정, 게시(GitHub 커밋 → 자동 배포)·이력·되돌리기, 수정 기록. 미리보기는 PC·모바일.
- **로컬 실행**
  1. `cp admin/.dev.vars.example admin/.dev.vars`
  2. `npx wrangler d1 migrations apply serotravel-admin --local --config admin/wrangler.jsonc`
  3. `npm run admin:build` 후 `npm run admin:api` (http://127.0.0.1:8811, localhost에서만 로그인 우회)
- **원격 DB 조회 예:**
  ```
  npx wrangler d1 execute serotravel-admin --remote --config admin/wrangler.jsonc --command "SELECT * FROM audit_log ORDER BY id DESC LIMIT 10"
  ```

## 6. 정기 갱신 작업
| 항목 | 주기 | 방법 |
|---|---|---|
| eSIM 가격(로밍도깨비·도시락·말톡) | 자동 3시간 | GitHub Actions |
| 수동 eSIM 요금(Airalo·Holafly·Nomad 등, 쿠팡) | 주 1회 권장 | `src/data/esimPlans.ts` 확인일 갱신. 도시락 쿠팡 가격은 즉시할인(20%) 적용가라 할인 종료 여부를 꼭 확인(`AUTO_CHANNELS`). **확인일 7일이 지나면 쿠팡 가격은 자동으로 숨겨짐**(최근 자동 수집일 기준). 갱신은 루틴 `docs/routines/coupang-price-check.md` — 원래 PC는 Claude 앱 예약 작업 `coupang-price-check`(월·목 10:00)가 실행, 다른 PC에서는 이 문서로 예약 작업을 다시 만들거나 "쿠팡 가격 확인해줘"로 수동 실행 |
| 렌터카 회사별 공식 정가 | 월 1회 | 각사 **한국어(외국 면허) 사이트** 요금 확인 → `rentalCompanies.ts` (토요타·닛폰은 한국어 사이트가 일본 사이트보다 15~20% 비쌈, 면책보상 별도. 타임즈는 403 차단으로 미수록) |
| 렌터카 참고 시세 | 월 1회 ("렌터카 시세 갱신") | Claude in Chrome으로 kr.trip.com 공항별 검색 결과를 **공항당 1회만** 열어 1일 최저가 기록 → `rentalMarket.ts`. CAPTCHA가 뜨면 건너뜀(우회 금지), 자동 반복 조회 금지 |
| 환율 | 필요 시 | `FX_JPY_KRW`(japanData), `FX_USD_KRW`(esimPlans) |
| GitHub 토큰 만료 | 만료 전 | 새 토큰 → `npx wrangler secret put GITHUB_TOKEN --config admin/wrangler.jsonc` |

## 7. 남은 일 (우선순위)
1. **GA4 (사용자 작업):** affiliate_click을 주요 이벤트로 표시, 데이터 보관 14개월로 변경.
2. **검색 등록은 보류(사용자 결정, 2026-12-03).** 상품·기능 개발이 끝난 뒤 Google Search Console·네이버 서치어드바이저 등록과 사이트맵 제출. 그전에는 등록하지 않는다.
3. **AdSense 승인 후 광고 단위 ID 2개 입력.**
4. **Trip.com 딥링크 클릭 추적 확인.** 안 잡히면 공항별 단축 링크 방식으로 되돌린다.
5. **제휴 위젯 확인:** Trip.com·Klook·DiscoverCars·Travelpayouts 대시보드에 렌터카 목록·가격 위젯이나 API가 있으면, 실시간 가격 칸에 목록을 직접 표시한다(사용자 희망).
6. **사업자 정보(상호·대표·사업자번호·이메일):** 어드민 → 사이트 설정에서 입력 후 게시. 비어 있는 항목은 화면에 숨겨진다.
7. **쿠팡 최종 승인 후** 공식몰보다 싼 쿠팡 eSIM 옵션을 옵션별 링크로 추가한다.
8. **선택:** 렌터카 요금·시세를 어드민에서 편집, 커뮤니티 글 기능, 관리자 권한 분리, 도메인 이메일(보류).

## 8. 사용자 선호·규칙 (중요)
- **한국어로 답한다.** 간결하게(caveman 모드 사용 중).
- **커밋·푸시는 사용자가 요청할 때만** 한다. push 전 rebase. 자동 모드 분류기가 요청 없는 push를 막는다.
- 사이트에 **BM·내부 로직·수집 주기·판매처/요금제 개수를 노출하지 않는다.** 법적 고지(제휴 고지, 쿠팡 고지)만 유지한다.
- 크롤링은 승인된 eSIM 판매처 3시간 수집만 허용. 다른 사이트 자동 수집, CAPTCHA 우회, 비공개 API 호출은 금지.
- 가짜 수치·가짜 후기를 쓰지 않는다. 샘플 콘텐츠는 샘플로 표시한다.
- 비밀값(토큰·API 키·관리자 이메일)은 채팅에 받지 않고, 공개 저장소에 커밋하지 않는다.
- UI는 모바일(360~390px)에서 넘침·잘림이 없는지 실제 렌더링으로 확인한다(puppeteer-core + 설치된 Chrome 사용).
- 렌터카는 정확성 우선: 공식 사이트에서 직접 확인한 값만 쓰고, 미확인은 제외하고 그 사실을 명시한다.

## 9. 새 PC 준비
1. Node 22 이상, Git, Chrome 설치
2. `git clone https://github.com/uoohakim-wq/eSIM.git` → `cd eSIM` (Next 앱은 저장소 루트)
3. `npm ci`
4. `npx wrangler login` (별도 터미널에서 실행하고 브라우저에서 Allow)
5. 확인: `npx tsc --noEmit -p .`, `npx eslint`, `npm run build`, `npm run admin:check`
6. Claude in Chrome 확장 설치(렌터카 시세 조사용, 선택)

---

## 새 세션 시작 프롬프트 (복사해서 사용)

```
새로트래블(serotravel.co.kr) 작업을 이어서 한다. 저장소 루트의 docs/HANDOFF.md와 CLAUDE.md를 먼저 읽고,
현재 구조·제휴 현황·규칙·남은 일을 파악한 뒤 한국어로 간단히 요약해줘.
그다음 "7. 남은 일"에서 내가 먼저 할 일(계정 쪽)과 네가 바로 할 수 있는 일을 나눠서 제안해줘.
규칙: 커밋·푸시는 내가 요청할 때만, 비밀값은 채팅으로 받지 말 것, 사이트에 BM·개수 노출 금지.
```
