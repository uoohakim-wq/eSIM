import { Handshake, Headset, ReceiptText } from "lucide-react";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";

const PILLARS = [
  {
    icon: Handshake,
    title: "현지 100% 직계약 구조",
    body: "여행사 중간 유통 단계를 거치지 않아 중간 수수료가 붙지 않습니다.",
  },
  {
    icon: ReceiptText,
    title: "숨겨진 비용 0원",
    body: "유류할증료·택스를 포함한 총액 기준으로 계산하고 표시합니다.",
  },
  {
    icon: Headset,
    title: "전담 인하우스 케어",
    body: "예약부터 현지 응대까지 직접 운영합니다.",
  },
];

// 신뢰 지표: 근거 있는(사이트가 실제로 제공하는) 수치만 표시
const FACTS = [
  { value: `${CITIES.length}곳`, label: "비교 가능한 일본 도시" },
  { value: `${CITIES.length * DAYS_OPTIONS.length}개`, label: "일정별 상세 계산기" },
  { value: "월 1회", label: "평균 시세 갱신" },
];

// Deep Brand Green 배경: 모든 텍스트·아이콘은 순백색(보조 설명만 white/90)
export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-brand-deep text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 id="about-title" className="max-w-3xl break-keep text-3xl font-black tracking-tight sm:text-4xl">
          중간 마진을 없애니, 여행 가격이 투명해졌습니다
        </h2>
        <p className="mt-4 max-w-2xl break-keep text-lg text-white/90">
          계산기로 확인한 고정비 그대로, 직계약 인하우스 상품으로 이어집니다.
        </p>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-3xl border border-white/20 bg-white/10 p-6">
              <Icon className="size-8 text-white" aria-hidden />
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 break-keep text-white/90">{body}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-10 grid gap-6 rounded-3xl border border-white/20 p-6 sm:grid-cols-3 sm:p-8">
          {FACTS.map((fact) => (
            <div key={fact.label} className="text-center">
              <dt className="text-sm text-white/90">{fact.label}</dt>
              <dd className="mt-1 text-3xl font-black tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
