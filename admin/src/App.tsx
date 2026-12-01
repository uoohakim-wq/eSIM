import { useEffect, useState } from "react";
import { History, LayoutDashboard, LogOut, MessagesSquare, Package, Send, Settings, Tags } from "lucide-react";
import logoUrl from "../../public/logo.png";
import { api } from "./api";
import { ContentProvider, useStore } from "./store";
import { useRoute } from "./router";
import { ErrorBox } from "./ui";
import Dashboard from "./pages/Dashboard";
import ProductList from "./pages/ProductList";
import ProductEdit from "./pages/ProductEdit";
import Categories from "./pages/Categories";
import Community from "./pages/Community";
import SiteSettings from "./pages/SiteSettings";
import Publish from "./pages/Publish";
import AuditLog from "./pages/AuditLog";

const NAV = [
  { path: "", label: "대시보드", icon: LayoutDashboard },
  { path: "products", label: "여행 상품", icon: Package },
  { path: "categories", label: "카테고리", icon: Tags },
  { path: "community", label: "커뮤니티", icon: MessagesSquare },
  { path: "settings", label: "사이트 설정", icon: Settings },
  { path: "publish", label: "게시", icon: Send },
  { path: "audit", label: "수정 기록", icon: History },
];

function Shell() {
  const route = useRoute();
  const { data, loadError } = useStore();
  const [email, setEmail] = useState<string | null>(null);
  const pending = data?.changes.reduce((n, c) => n + c.items.length, 0) ?? 0;

  useEffect(() => {
    api.me().then((r) => setEmail(r.email)).catch(() => setEmail(null));
  }, []);

  const section = route[0] ?? "";
  let page;
  if (!data) page = loadError ? <ErrorBox error={loadError} /> : <p className="text-ink-sub">불러오는 중…</p>;
  else if (section === "products" && route[1]) page = <ProductEdit id={route[1]} />;
  else if (section === "products") page = <ProductList />;
  else if (section === "categories") page = <Categories />;
  else if (section === "community") page = <Community />;
  else if (section === "settings") page = <SiteSettings />;
  else if (section === "publish") page = <Publish />;
  else if (section === "audit") page = <AuditLog />;
  else page = <Dashboard />;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      <aside className="border-b border-line bg-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <a href="#/" className="flex items-center gap-2">
            <img src={logoUrl} alt="새로트래블" className="h-7 w-auto" />
            <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">어드민</span>
          </a>
        </div>
        <nav aria-label="어드민 메뉴" className="px-2 pb-3">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {NAV.map(({ path, label, icon: Icon }) => {
              const active = section === path;
              return (
                <li key={path} className="shrink-0">
                  <a
                    href={`#/${path}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${
                      active ? "bg-brand-tint text-brand-tint-ink" : "text-ink-sub hover:bg-surface-alt hover:text-ink"
                    }`}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                    {path === "publish" && pending > 0 && (
                      <span className="ml-auto rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white">{pending}</span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden border-t border-line-soft px-4 py-3 text-xs text-ink-sub md:block">
          <p className="break-all">{email ?? "-"}</p>
          {/* Cloudflare Access 로그아웃 */}
          <a href="/cdn-cgi/access/logout" className="mt-2 inline-flex items-center gap-1 font-semibold hover:text-ink">
            <LogOut className="size-3.5" aria-hidden />
            로그아웃
          </a>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-6 sm:px-8">{page}</main>
    </div>
  );
}

export default function App() {
  return (
    <ContentProvider>
      <Shell />
    </ContentProvider>
  );
}
