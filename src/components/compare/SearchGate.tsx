"use client";

import type { ReactNode } from "react";
import { Search } from "lucide-react";
import AdSlot from "@/components/ads/AdSlot";

export type SearchPhase = "idle" | "loading" | "ready";

interface Props {
  phase: SearchPhase;
  onSearch: () => void;
  idleTitle: string; // 조회 전 안내 문구
  loadingText: string; // 조회 중 문구
  adSlot: string; // 조회 중·후 아래에 붙는 광고 자리 (값이 없으면 그리지 않음)
  children: ReactNode; // 조회 결과
}

// 조회 결과를 '조회하기' 뒤에 펼쳐 보여주는 틀
// - 결과 내용은 처음부터 페이지에 들어 있고(검색 로봇이 읽을 수 있음) 조회 전까지 화면에서만 접어 둠
// - 조회 중에는 진행 표시 아래 광고 자리를 보여주고, 결과가 나온 뒤에도 광고는 같은 자리에 그대로 둠(가리거나 사라지지 않음)
export default function SearchGate({ phase, onSearch, idleTitle, loadingText, adSlot, children }: Props) {
  return (
    <>
      {phase === "idle" && (
        <div className="mt-8 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-10 text-center">
          <p className="break-keep font-bold text-ink">{idleTitle}</p>
          <p className="mt-1 break-keep text-sm text-ink-sub">맨 위에서 고른 여행지·일정·인원으로 찾아드려요.</p>
          <button
            type="button"
            onClick={onSearch}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-bold text-white transition hover:bg-brand-hover"
          >
            <Search className="size-4" aria-hidden />
            조회하기
          </button>
        </div>
      )}

      {phase === "loading" && (
        <div role="status" className="relative mt-8 overflow-hidden rounded-3xl border border-line bg-white px-6 py-10 text-center">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1 overflow-hidden">
            <div className="h-full w-full animate-scan bg-linear-to-r from-transparent via-brand to-transparent [animation-iteration-count:infinite]" />
          </div>
          <span aria-hidden className="mx-auto block size-8 animate-spin rounded-full border-4 border-brand-tint border-t-brand motion-reduce:animate-none" />
          <p className="mt-4 break-keep font-bold text-ink">{loadingText}</p>
          <p className="mt-1 text-sm text-ink-sub">잠시만 기다려 주세요.</p>
        </div>
      )}

      {/* 조회 결과: 조회 전에는 화면에서만 숨김 */}
      <div hidden={phase !== "ready"}>{children}</div>

      {phase !== "idle" && <AdSlot slot={adSlot} contained={false} className="mt-8" />}
    </>
  );
}
