// 구글 애드센스 설정 (게시자 ID는 페이지 소스에 공개되는 값)
export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-3025747717864404";

// 수동 광고 단위 ID (AdSense → 광고 → 광고 단위별 → 디스플레이 광고, 반응형으로 생성 후 data-ad-slot 값 입력)
// 비어 있으면 해당 자리는 아무것도 그리지 않음
export const AD_SLOTS = {
  esimSearch: "", // 최저가 계산기: eSIM·와이파이 '조회하기' 진행 표시 아래 (결과가 나온 뒤에도 유지)
  rentalSearch: "", // 최저가 계산기: 현지 이동 '조회하기' 진행 표시 아래 (결과가 나온 뒤에도 유지)
};
