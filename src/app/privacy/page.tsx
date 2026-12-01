import type { Metadata } from "next";
import { SITE_NAME } from "@/data/japanData";
import { BUSINESS_INFO, CONTACT_CHANNELS, isFilled } from "@/data/siteContent";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: `${SITE_NAME} 개인정보처리방침: 수집 항목, 쿠키와 광고·분석 도구, 제휴 링크, 문의처 안내.`,
  alternates: { canonical: "/privacy" },
};

const EFFECTIVE_DATE = "2026-12-01";

// 실제 값을 넣은 항목만 표시
const contactLines = (
  [
    ["운영자", BUSINESS_INFO.companyName],
    ["책임자", BUSINESS_INFO.ceo],
    ["주소", BUSINESS_INFO.address],
    ["전화", BUSINESS_INFO.phone],
    ["이메일", BUSINESS_INFO.email],
  ] as [string, string][]
).filter(([, value]) => isFilled(value));

// 외부 링크 공통 속성
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const linkClass = "break-all font-semibold text-brand-deep underline underline-offset-2";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line-soft pt-8">
      <h2 id={id} className="text-xl font-black tracking-tight text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 break-keep leading-relaxed text-ink-sub">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-white">
        <div className="mx-auto max-w-3xl space-y-8 px-4 py-14 sm:px-6 sm:py-20">
          <header>
            <h1 className="text-3xl font-black tracking-tight text-ink sm:text-4xl">개인정보처리방침</h1>
            <p className="mt-4 break-keep leading-relaxed text-ink-sub">
              {SITE_NAME}(이하 &lsquo;사이트&rsquo;)는 이용자의 개인정보를 소중히 다루며, 「개인정보 보호법」 등 관련 법령을
              지킵니다. 이 방침은 사이트가 어떤 정보를 어떻게 다루는지 알려드립니다.
            </p>
            <p className="mt-2 text-sm text-ink-muted">시행일 {EFFECTIVE_DATE}</p>
          </header>

          <Section id="collect" title="1. 수집하는 개인정보">
            <p>
              사이트는 회원가입·로그인·문의 양식이 없으며, 이름·연락처·결제 정보 등 이용자를 직접 식별하는 정보를 수집하지
              않습니다. 여행 일정·인원 등 계산기에 입력한 값은 이용자의 브라우저 안에서만 계산에 쓰이고 사이트 서버에 저장되지 않습니다(방문 통계에는 선택한 도시·일정 같은 익명 값이 포함될 수 있습니다).
            </p>
            <p>
              다만 아래 2항의 광고·분석·제휴 도구가 서비스 제공 과정에서 접속 기록, IP 주소, 기기·브라우저 정보, 쿠키 등을 자동으로
              수집할 수 있습니다.
            </p>
          </Section>

          <Section id="cookies" title="2. 쿠키와 외부 서비스">
            <p>사이트는 다음 외부 서비스를 이용하며, 각 서비스는 자체 쿠키 등을 사용할 수 있습니다.</p>
            <ul className="list-disc space-y-3 pl-5">
              <li>
                <strong className="text-ink">Google AdSense (광고)</strong>: Google을 포함한 제3자 공급업체는 쿠키를 사용해 이용자가
                이 사이트나 다른 웹사이트를 방문한 기록을 바탕으로 광고를 게재합니다. Google은 광고 쿠키를 사용해 이용자의 방문
                기록에 맞는 광고를 이용자와 Google 파트너가 보여줄 수 있게 합니다. 맞춤 광고는{" "}
                <a href="https://adssettings.google.com" {...ext} className={linkClass}>
                  Google 광고 설정
                </a>
                에서 끌 수 있고, 제3자 공급업체의 맞춤 광고 쿠키는{" "}
                <a href="https://www.aboutads.info/choices/" {...ext} className={linkClass}>
                  aboutads.info
                </a>
                에서 거부할 수 있습니다. 자세한 내용은{" "}
                <a href="https://policies.google.com/technologies/ads?hl=ko" {...ext} className={linkClass}>
                  Google 광고 정책
                </a>
                을 참고하세요.
              </li>
              <li>
                <strong className="text-ink">Google Analytics (방문 통계)</strong>: 방문 수, 이용 경로 등 통계를 내기 위해 쿠키를
                사용할 수 있습니다. 통계 수집을 원하지 않으면{" "}
                <a href="https://tools.google.com/dlpage/gaoptout?hl=ko" {...ext} className={linkClass}>
                  Google 애널리틱스 차단 부가기능
                </a>
                을 설치할 수 있습니다.
              </li>
              <li>
                <strong className="text-ink">제휴 링크 (쿠팡 파트너스, Travelpayouts 등)</strong>: 사이트의 일부 구매 링크는 제휴
                링크입니다. 링크를 누르면 해당 판매처나 제휴 플랫폼이 구매 연결 여부를 확인하기 위해 쿠키를 사용할 수 있으며, 이때의
                정보 처리는 각 판매처·플랫폼의 개인정보처리방침을 따릅니다.
              </li>
            </ul>
          </Section>

          <Section id="refuse" title="3. 쿠키를 거부하는 방법">
            <p>
              브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다. 예: Chrome은 설정 → 개인정보 보호 및 보안 → 서드
              파티 쿠키, Safari는 설정 → 개인정보 보호. 쿠키를 거부해도 가격 비교 기능은 그대로 이용할 수 있습니다.
            </p>
          </Section>

          <Section id="retention" title="4. 보유 기간과 파기">
            <p>
              사이트가 직접 수집·보관하는 개인정보는 없습니다. 외부 서비스가 수집한 정보의 보유 기간은 각 서비스의 정책을
              따릅니다.
            </p>
          </Section>

          <Section id="third-party" title="5. 제3자 제공·처리 위탁">
            <p>
              사이트는 이용자의 개인정보를 제3자에게 제공하거나 처리를 위탁하지 않습니다. 사이트는 Cloudflare 호스팅을
              이용하며, 접속 과정에서 보안·운영을 위한 접속 기록이 처리될 수 있습니다.
            </p>
          </Section>

          <Section id="rights" title="6. 이용자의 권리">
            <p>
              이용자는 언제든 쿠키 거부, 맞춤 광고 해제 등으로 정보 수집을 제한할 수 있으며, 개인정보와 관련한 열람·정정·삭제 등을
              아래 문의처로 요청할 수 있습니다.
            </p>
          </Section>

          <Section id="contact" title="7. 개인정보 보호책임자·문의">
            <dl className="space-y-1">
              {contactLines.map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-2">
                  <dt className="font-bold text-ink">{label}</dt>
                  <dd className="break-all">{value}</dd>
                </div>
              ))}
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-bold text-ink">문의 채널</dt>
                <dd>
                  {CONTACT_CHANNELS.map((c, i) => (
                    <span key={c.key}>
                      {i > 0 && " · "}
                      <a href={c.href} {...ext} className={linkClass}>
                        {c.label}
                      </a>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <p>
              개인정보 침해에 대한 신고·상담은 개인정보침해신고센터(국번 없이 118,{" "}
              <a href="https://privacy.kisa.or.kr" {...ext} className={linkClass}>
                privacy.kisa.or.kr
              </a>
              )에도 할 수 있습니다.
            </p>
          </Section>

          <Section id="changes" title="8. 방침 변경">
            <p>이 방침이 바뀌면 시행일과 함께 이 페이지에 알립니다.</p>
          </Section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
