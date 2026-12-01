import Link from "next/link";
import { Calculator } from "lucide-react";
import { LAST_UPDATED, SITE_NAME } from "@/data/japanData";
import { BUSINESS_INFO, SOCIAL_LINKS } from "@/data/siteContent";
import { INHOUSE_ENABLED } from "@/data/products";
import { visibleNavPages } from "@/components/site/SiteHeader";


const activeSocialLinks = SOCIAL_LINKS.filter((link) => link.href);

export default function SiteFooter() {
  return (
    // 모바일 하단 고정 바에 가리지 않도록 아래 여백 확보
    <footer className="bg-brand-deep pb-28 text-white md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1.4fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 rounded-full focus-visible:outline-white">
            <span aria-hidden className="grid size-8 place-items-center rounded-full bg-white text-brand-deep">
              <Calculator className="size-4" strokeWidth={2.5} />
            </span>
            <span className="text-lg font-black tracking-tight">{SITE_NAME}</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/90">
            일본 eSIM·렌터카 가격을 판매처별로 비교하고, 여행 고정비를 1인 기준으로 계산합니다.
          </p>
        </div>

        <nav aria-label="바로가기">
          <h2 className="text-sm font-bold">바로가기</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {visibleNavPages().map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="text-white/90 underline-offset-4 hover:text-white hover:underline focus-visible:outline-white"
                >
                  {item.label}
                  {item.soon && " (준비 중)"}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="text-sm">
          <h2 className="font-bold">고객센터</h2>
          <p className="mt-4 text-white/90">
            전화 {BUSINESS_INFO.phone} · {BUSINESS_INFO.csHours}
          </p>
          <p className="mt-1 break-all text-white/90">이메일 {BUSINESS_INFO.email}</p>
          {activeSocialLinks.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {activeSocialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full border border-white/40 px-3 py-1 text-xs font-semibold hover:bg-white/10 focus-visible:outline-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <ul className="mt-6 space-y-1 break-keep text-xs text-white/90">
            <li>
              상호 {BUSINESS_INFO.companyName} · 대표 {BUSINESS_INFO.ceo}
            </li>
            <li>주소 {BUSINESS_INFO.address}</li>
            <li>사업자등록번호 {BUSINESS_INFO.bizNumber}</li>
            {/* 여행상품 직접 판매(인하우스) 시에만 필요한 표시 항목 */}
            {INHOUSE_ENABLED && (
              <>
                <li>통신판매업 신고 {BUSINESS_INFO.mailOrderNumber}</li>
                <li>관광사업 등록 {BUSINESS_INFO.tourismNumber}</li>
              </>
            )}
            <li>호스팅 제공 {BUSINESS_INFO.hostingProvider}</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-xs text-white/90 sm:px-6">
          <p>
            ※ 계산 결과는 평균 시세 기반 추정치이며(기준일 {LAST_UPDATED}), 최종 결제 금액은 예약 시점 판매처 기준입니다.
          </p>
          <p>※ 일부 링크는 제휴 링크이며, 이를 통해 구매 시 소정의 수수료를 받을 수 있습니다.</p>
          <p>※ 이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
          <p>
            <Link href="/privacy" className="font-bold underline-offset-2 hover:underline">
              개인정보처리방침
            </Link>
          </p>
          <p>© {LAST_UPDATED.slice(0, 4)} {SITE_NAME}</p>
        </div>
      </div>
    </footer>
  );
}
