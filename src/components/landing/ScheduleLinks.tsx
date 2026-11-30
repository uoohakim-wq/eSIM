import Link from "next/link";
import { CITIES, DAYS_OPTIONS } from "@/data/japanData";
import { formatNightsDays } from "@/lib/format";

interface Props {
  currentCitySlug?: string;
  currentDays?: number;
}

// SEO 내부 링크 허브: 25개 정적 일정 페이지 연결
export default function ScheduleLinks({ currentCitySlug, currentDays }: Props) {
  return (
    <section aria-labelledby="schedule-links-title" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 id="schedule-links-title" className="text-2xl font-black tracking-tight text-ink">
          일정별 상세 계산기 바로가기
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((city) => (
            <li key={city.slug} className="rounded-3xl border border-line p-5">
              <h3 className="font-bold text-ink">
                {city.name} <span className="text-sm font-normal text-ink-sub">({city.airport})</span>
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {DAYS_OPTIONS.map((d) => {
                  const current = city.slug === currentCitySlug && d === currentDays;
                  return (
                    <li key={d}>
                      <Link
                        href={`/${city.slug}/${d}days`}
                        aria-current={current ? "page" : undefined}
                        className={`inline-block rounded-full border px-3 py-1.5 text-sm transition ${
                          current
                            ? "border-brand bg-brand font-bold text-white"
                            : "border-line font-semibold text-ink-sub hover:border-brand hover:text-ink"
                        }`}
                      >
                        {formatNightsDays(d)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
