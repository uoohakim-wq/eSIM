# 루틴: 도시락eSIM 쿠팡 가격 확인 (주 2회)

Claude 앱 예약 작업 `coupang-price-check`가 이 문서를 따라 실행한다. 수동으로 돌릴 때도 같은 절차를 따른다.

## 목적
`src/data/esimPlans.ts`의 `AUTO_CHANNELS`에 있는 도시락eSIM 쿠팡 트래블 가격을 실제 상품 페이지와 맞추고 `checkedAt`을 갱신한다.
확인일이 7일을 넘기면 사이트에서 쿠팡 가격이 자동으로 숨겨지므로, 이 루틴이 그 전에 갱신한다.

## 지켜야 할 것
- 상품 페이지는 **한 번만** 연다. 다시 시도하지 않는다.
- CAPTCHA, 접속 차단, 로그인 요구, 오류 화면이 나오면 **바로 멈추고** 보고만 한다. 우회하지 않는다.
- 로그인, 장바구니, 구매, 옵션 클릭을 하지 않는다. 다른 쿠팡 페이지(검색 등)나 다른 사이트는 열지 않는다. 비공개 API를 직접 호출하지 않는다. 화면에 렌더링된 내용만 읽는다.
- 바꾸는 파일은 `src/data/esimPlans.ts` 하나뿐이다.
- 보고는 한국어로 짧게 한다.

## 절차
1. 저장소 `D:\Project00\eSIM\jp-travel-calc`에서 시작한다.
   - `git status --short`로 `src/data/esimPlans.ts`에 커밋 안 된 변경이 있으면 멈추고 보고한다(사람이 작업 중).
   - `git fetch && git rebase origin/main` (다른 파일에 커밋 안 된 변경이 있어 rebase가 안 되면 멈추고 보고).
2. 내장 브라우저(`mcp__Claude_Browser__navigate`)로 https://trip.coupang.com/tp/products/30000000623225 를 연다.
   - 내장 브라우저를 쓸 수 없으면 멈추고 보고한다. curl로 대신 읽지 않는다(옵션 목록이 없음).
3. `mcp__Claude_Browser__javascript_tool`로 아래 코드를 실행해 옵션 가격을 읽는다.
   ```js
   const want = /^일본 (매일 (1GB|2GB|3GB|5GB)|무제한) 로컬망 (\d+)일권$/;
   const out = {};
   [...document.querySelectorAll("*")].filter(e => e.children.length === 0 && want.test(e.textContent.trim())).forEach(e => {
     const m = e.textContent.trim().match(want);
     let p = e; for (let i = 0; i < 4 && p.parentElement; i++) { p = p.parentElement; if (/원/.test(p.innerText)) break; }
     const t = p.innerText.replace(/\s+/g, " ");
     const price = t.match(/([\d,]+) 원/);
     (out[m[1]] ??= []).push([Number(m[3]), price ? Number(price[1].replace(/,/g, "")) : null, /\d+%/.test(t)]);
   });
   out;
   ```
   결과는 `{ "매일 1GB": [[일수, 판매가, 할인표시여부], ...], ... }` 형태다. 옵션이 하나도 안 나오면 페이지 구조가 바뀐 것이므로 멈추고 보고한다.
4. `src/data/esimPlans.ts`의 `AUTO_CHANNELS`를 갱신한다 (2~14일만 사용).
   - 각 요금제(`매일 1GB`, `매일 2GB`, `매일 3GB`, `매일 5GB`, `무제한`)의 `days2to14([...])` 배열을 읽은 판매가로 바꾼다.
   - 어떤 일수 옵션이 페이지에 없으면 `days2to14` 대신 `[[일수, 가격], ...]` 형태로 그 일수를 빼고 적는다. 요금제 옵션이 통째로 없으면 그 줄을 지운다.
   - 할인 표시(%)가 하나도 없으면 `dosirakCoupang`의 `promoDays: prices.map(([d]) => d)`를 `promoDays: []`로 바꾼다. 다시 할인이 생기면 되돌린다.
   - `dosirakCoupang`의 `checkedAt`과 위 주석의 확인 날짜를 오늘 날짜(YYYY-MM-DD, 이 PC 기준)로 바꾼다.
   - 공식몰 가격(`src/data/auto/esim-prices.json`의 `dosirak-로컬 소프트뱅크 …` 시리즈)과 비교해, 주석의 "2~6일은 공식몰과 같고, 7일 이상은 …" 설명이 틀리면 고친다.
5. 확인: `npx tsc --noEmit -p .` 와 `npm run build`가 통과해야 한다. 실패하면 변경을 되돌리고(`git checkout -- src/data/esimPlans.ts`) 보고한다.
6. 변경이 있으면 커밋·푸시한다 (가격이 같아도 `checkedAt`이 바뀌므로 보통 변경이 있음).
   ```
   git add src/data/esimPlans.ts
   git commit -m "chore(data): refresh Dosirak Coupang prices (YYYY-MM-DD)" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
   git fetch && git rebase origin/main && git push origin HEAD:main
   ```
   `src/data/esimPlans.ts` 말고 다른 파일은 스테이징하지 않는다.
7. 보고 (한국어, 5줄 안팎): 바뀐 가격(일수·전/후), 공식몰보다 싼·같은·비싼 옵션 수, 할인 여부, 커밋 해시. 공식몰보다 **비싼** 옵션이 생겼으면 눈에 띄게 알린다(그 옵션은 사이트에서 자동으로 공식몰이 1순위가 됨).
