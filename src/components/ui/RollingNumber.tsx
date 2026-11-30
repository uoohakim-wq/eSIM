import { formatNumber } from "@/lib/format";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
const ROW = 1.15; // 자릿수 한 칸 높이(em) = 줄 높이

interface Props {
  value: number;
  suffix?: string;
  className?: string;
}

// 숫자가 바뀌면 자릿수마다 0~9 띠가 굴러가며 새 값에 멈춤 (CSS transition만 사용 → 서버 렌더와 동일, 하이드레이션 안전)
// 스크린리더에는 최종 값만 읽히고 굴러가는 띠는 숨김. 모션 줄이기 설정 시 즉시 최종 값.
export default function RollingNumber({ value, suffix = "원", className = "" }: Props) {
  const text = formatNumber(value);
  const chars = [...text];

  return (
    <span className={`inline-flex items-baseline ${className}`}>
      <span className="sr-only">
        {text}
        {suffix}
      </span>
      <span aria-hidden className="inline-flex select-none items-baseline tabular-nums">
        {chars.map((ch, i) => {
          const fromRight = chars.length - i; // 자리 기준 key → 자릿수가 늘어도 1의 자리끼리 이어서 굴러감
          if (!/\d/.test(ch)) return <span key={`sep-${fromRight}`}>{ch}</span>;
          return (
            // overflow-clip: 스크롤 컨테이너가 아니라 기준선이 주변 글자와 맞음
            <span key={`digit-${fromRight}`} className="inline-block overflow-clip" style={{ height: `${ROW}em` }}>
              <span
                className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
                style={{ transform: `translateY(-${Number(ch) * ROW}em)`, lineHeight: ROW }}
              >
                {DIGITS.map((d) => (
                  <span key={d} style={{ height: `${ROW}em` }}>
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
        {suffix}
      </span>
    </span>
  );
}
