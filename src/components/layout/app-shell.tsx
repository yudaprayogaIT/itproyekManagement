"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell, CalendarDays, CheckSquare2, ChevronLeft, ChevronRight, GitPullRequest,
  Inbox, LayoutDashboard, Menu, Moon, Search, Settings2, ShieldCheck,
  Sun, TriangleAlert, Wrench, X, FolderKanban, ListTodo, LogOut, AppWindow,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { getBreadcrumbs, isRouteActive } from "@/config/workspace-routes";
import type { NavigationGroup, PreviewUser } from "@/types/workspace";
import { logoutPreview } from "@/app/login/actions";

const icons = {
  dashboard: LayoutDashboard, work: CheckSquare2, requests: Inbox, notifications: Bell,
  projects: FolderKanban, backlog: ListTodo, timeline: CalendarDays, changes: GitPullRequest, applications: AppWindow,
  approvals: ShieldCheck,
  quality: ShieldCheck, maintenance: Wrench, incident: TriangleAlert,
};

export function AppShell({ children, user, navigation }: { children: React.ReactNode; user: PreviewUser | null; navigation: NavigationGroup[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const breadcrumbs = getBreadcrumbs(pathname);
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutPreview();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return <div className="app-shell" data-collapsed={collapsed}>
    {mobileOpen && <button className="fixed inset-0 z-40 bg-black/40 md:hidden" aria-label="Tutup navigasi" onClick={() => setMobileOpen(false)} />}
    <aside id="workspace-sidebar" className="app-sidebar flex flex-col p-4 md:p-5" data-open={mobileOpen} aria-label="Sidebar aplikasi">
      <div className="mb-7 flex items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-3">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-lime shadow-sm">
            <svg viewBox="0 0 18 18" className="size-[19px]" fill="none"><rect x="2" y="2" width="6" height="14" rx="2" fill="#1C211F"/><rect x="10" y="2" width="6" height="8" rx="2" fill="#1C211F"/></svg>
          </span>
          <span className="sidebar-brand-name truncate text-xl font-extrabold tracking-tight">ITPM.</span>
        </div>
        <button className="rounded-lg p-2 md:hidden" aria-label="Tutup menu" onClick={() => setMobileOpen(false)}><X className="size-5" /></button>
      </div>
      <nav aria-label="Navigasi utama" className="flex-1 space-y-6">
        {navigation.map((group) => <div key={group.label}>
          <p className="sidebar-heading mb-2 px-3 text-[11px] font-bold tracking-wider text-muted-foreground">{group.label}</p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = icons[item.icon as keyof typeof icons] ?? LayoutDashboard;
              const active = isRouteActive(pathname, item.href);
              const base = `sidebar-link flex w-full min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${active ? "bg-[#1c211f] font-bold text-white dark:bg-lime dark:text-[#1c211f]" : "text-foreground/75 hover:bg-muted"}`;
              return <li key={`${item.href}-${item.label}`}>
                {item.available ? <Link href={item.href} aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined} className={base} onClick={() => setMobileOpen(false)}>
                  <Icon aria-hidden="true" className={`size-4 shrink-0 ${active ? "text-lime dark:text-[#1c211f]" : "text-muted-foreground"}`} />
                  <span className="sidebar-label truncate">{item.label}</span>
                </Link> : <span aria-disabled="true" title={`${item.label} — belum tersedia`} className={`${base} cursor-not-allowed opacity-65`}>
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span className="sidebar-label min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="sidebar-unavailable text-[10px] text-muted-foreground">Segera</span>
                </span>}
              </li>;
            })}
          </ul>
        </div>)}
      </nav>
      <div className="mt-5 space-y-1 border-t pt-4">
        <span className="sidebar-link flex min-h-10 items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground" aria-disabled="true" title="Pengaturan — belum tersedia"><Settings2 className="size-4" /><span className="sidebar-label">Pengaturan</span><span className="sidebar-unavailable ml-auto text-[10px]">Segera</span></span>
        <button className="sidebar-link hidden min-h-10 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted md:flex" aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"} aria-expanded={!collapsed} onClick={() => setCollapsed((value) => !value)}>
          {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}<span className="sidebar-label">Ciutkan menu</span>
        </button>
      </div>
    </aside>
    <div className="app-main">
      <header className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface shadow-sm md:hidden" aria-label="Buka menu" aria-controls="workspace-sidebar" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}><Menu className="size-5" /></button>
          <button className="hidden size-10 items-center justify-center rounded-full bg-surface shadow-sm md:flex" disabled title="Pencarian belum tersedia" aria-label="Pencarian belum tersedia"><Search className="size-5" /></button>
          <nav className="hidden truncate text-xs text-muted-foreground sm:block" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => <span key={`${index}-${crumb.label}`}>
              {index > 0 && <span className="mx-1">/</span>}
              {index === breadcrumbs.length - 1 ? <strong className="font-semibold text-foreground" aria-current="page">{crumb.label}</strong> : crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
            </span>)}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {user?.previewOnly && <span className="hidden rounded-full bg-[#e3f5ee] px-3 py-1 text-xs font-bold text-[#147a53] sm:inline-flex">Pratinjau lokal</span>}
          <button className="flex size-10 items-center justify-center rounded-full bg-surface shadow-sm" aria-label={mounted && theme === "dark" ? "Gunakan tema terang" : "Gunakan tema gelap"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
            {mounted && theme === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
          </button>
          <button className="flex size-10 items-center justify-center rounded-full bg-surface shadow-sm" disabled title="Notifikasi belum tersedia" aria-label="Notifikasi belum tersedia"><Bell className="size-5" /></button>
          <div className="relative"><button type="button" className="flex items-center gap-2 rounded-full p-1 hover:bg-muted" aria-label="Menu pengguna" aria-haspopup="menu" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen((open) => !open)}><Avatar initials={user?.initials ?? "IT"} /><span className="hidden text-sm font-bold lg:inline">{user?.name ?? "ITPM"}</span></button>{userMenuOpen && <div role="menu" className="absolute right-0 top-full z-30 mt-2 min-w-44 rounded-xl border bg-surface p-1 shadow-lg"><button type="button" role="menuitem" disabled={loggingOut} onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-muted disabled:opacity-50"><LogOut className="size-4" />{loggingOut ? "Keluar..." : "Keluar"}</button></div>}</div>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[1280px] min-w-0 px-4 pb-10 pt-4 sm:px-6 lg:px-8">{children}</main>
    </div>
  </div>;
}
