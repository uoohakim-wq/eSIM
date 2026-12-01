import { ArrowDownWideNarrow, CalendarCheck, Link2 } from "lucide-react";

// 가격 비교 서비스의 신뢰 근거: 실제로 지키는 운영 원칙만 적음
const PRINCIPLES = [
  {
    icon: ArrowDownWideNarrow,
    title: "순위는 가격으로만",
    body: "같은 일정·데이터 조건에서 1인 가격이 낮은 순서대로 보여드려요.",
  },
  {
    icon: CalendarCheck,
    title: "요금제마다 확인일 표시",
    body: "판매처·통신사 공식 정보에서 확인한 가격이에요. 요금제마다 확인 시각을 함께 적어요.",
  },
  {
    icon: Link2,
    title: "렌터카는 실시간 검색으로",
    body: "날짜·재고에 따라 바뀌는 렌터카는 고정 가격표 대신 비교 사이트의 공식 검색으로 바로 연결해요. 공식 정가는 참고용으로만 표시해요.",
  },
];

export default function PriceMethodSection() {
  return (
    <section id="method" aria-labelledby="method-title" className="bg-brand-deep text-white">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 id="method-title" className="max-w-3xl break-keep text-3xl font-black tracking-tight sm:text-4xl">
          가격 비교, 이렇게 합니다
        </h2>
        <p className="mt-4 max-w-2xl break-keep text-lg text-white/90">
          광고 순서가 아니라 같은 조건의 실제 가격으로 줄을 세워요.
        </p>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {PRINCIPLES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-3xl border border-white/20 bg-white/10 p-6">
              <Icon className="size-8 text-white" aria-hidden />
              <h3 className="mt-5 text-xl font-bold">{title}</h3>
              <p className="mt-2 break-keep text-white/90">{body}</p>
            </li>
          ))}
        </ul>

      </div>
    </section>
  );
}
