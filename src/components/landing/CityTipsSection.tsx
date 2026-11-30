import { Smartphone, TrainFront } from "lucide-react";
import type { CityData } from "@/data/japanData";

export default function CityTipsSection({ city }: { city: CityData }) {
  const tips = [
    { icon: Smartphone, title: "통신 팁", body: city.esimTip },
    { icon: TrainFront, title: "교통 팁", body: city.transitTip },
  ];

  return (
    <section aria-labelledby="city-tips-title" className="bg-surface-alt">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 id="city-tips-title" className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
          {city.name} 여행 실전 팁
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {tips.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-3xl border border-line bg-white p-6">
              <p className="flex items-center gap-2 font-bold text-ink">
                <Icon className="size-5 text-brand-deep" aria-hidden />
                {title}
              </p>
              <p className="mt-2 break-keep leading-relaxed text-ink-sub">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
