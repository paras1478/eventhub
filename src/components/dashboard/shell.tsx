"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, LogOut, PanelLeftClose, PanelLeftOpen, LayoutDashboard, CalendarDays, Users, BarChart3, Settings, Building2, ScrollText, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/client-api";
import { Logo } from "@/components/auth/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { TopBar } from "@/components/dashboard/top-bar";
import { toggleSidebar, useSidebarCollapsed } from "@/lib/sidebar-state";

const ICONS = { dashboard: LayoutDashboard, events: CalendarDays, users: Users, analytics: BarChart3, settings: Settings, orgs: Building2, activity: ScrollText, shield: ShieldCheck };
const NAV_TONE: Record<string, string> = { dashboard: "text-purple-400", events: "text-orange-400", users: "text-pink-400", analytics: "text-yellow-400", settings: "text-rose-400", orgs: "text-fuchsia-400", activity: "text-orange-300", shield: "text-green-400" };
export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; exact?: boolean };

export function DashboardShell({ nav, title, user, children, notify, createHref, settingsHref }: { nav: NavItem[]; title: string; user: { name: string; sub: string }; children: React.ReactNode; notify?: boolean; createHref?: string; settingsHref?: string }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const collapsed = useSidebarCollapsed();

  async function logout() {
    await api("/api/auth/logout", { method: "POST", body: {} });
    router.push("/login"); router.refresh();
  }
  const renderLinks = (compact: boolean) => (
    <nav className="space-y-1">
      {nav.map((n) => {
        const Icon = ICONS[n.icon];
        const active = n.exact ? path === n.href : path.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} onClick={() => setOpen(false)} title={compact ? n.label : undefined} aria-label={compact ? n.label : undefined}
            className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", compact && "justify-center px-0", active ? "bg-gradient-to-r from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-600/30" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900")}>
            <Icon className={cn(compact ? "h-5 w-5" : "h-4 w-4", !active && NAV_TONE[n.icon])} />{!compact && n.label}
          </Link>);
      })}
    </nav>
  );
  const links = renderLinks(false);
  const compactAccount = (
    <div className="flex flex-col items-center gap-3 border-t border-slate-200 pt-4">
      <span title={user.name} className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">{user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
      <ThemeToggle />
      <button onClick={logout} title="Sign out" aria-label="Sign out" className="grid h-10 w-10 place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-red-600"><LogOut className="h-4 w-4" /></button>
    </div>
  );
  const account = (
    <div className="border-t border-slate-200 pt-4">
      <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
      <p className="truncate text-xs text-slate-500">{user.sub}</p>
      <div className="mt-3 flex items-center justify-between"><button onClick={logout} className="flex items-center gap-2 text-sm text-slate-600 hover:text-red-600"><LogOut className="h-4 w-4" />Sign out</button><ThemeToggle className="hidden lg:block" /></div>
    </div>
  );
  return (
    <div className="min-h-screen lg:flex">
      <aside className={cn("hidden shrink-0 flex-col justify-between overflow-hidden border-r border-slate-200 bg-white p-4 shadow-sm transition-[width] duration-300 lg:flex lg:sticky lg:top-0 lg:h-screen", collapsed ? "w-[84px] items-stretch" : "w-64")}>
        <div>
          <div className={cn("mb-6 flex items-center", collapsed ? "justify-center" : "justify-between px-2")}>
            <Logo iconOnly={collapsed} />
            {!collapsed && <button type="button" onClick={toggleSidebar} aria-label="Collapse sidebar" title="Collapse sidebar" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"><PanelLeftClose className="h-4 w-4" /></button>}
          </div>
          {collapsed && <button type="button" onClick={toggleSidebar} aria-label="Expand sidebar" title="Expand sidebar" className="mx-auto mb-4 grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"><PanelLeftOpen className="h-4 w-4" /></button>}
          {!collapsed && <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>}
          {renderLinks(collapsed)}
        </div>
        {collapsed ? compactAccount : account}
      </aside>
      <div className="flex-1 min-w-0">
        <TopBar title={title} user={user} notify={notify} createHref={createHref} settingsHref={settingsHref} onLogout={logout} />
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
          <Logo /><div className="flex items-center gap-2"><ThemeToggle /><button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-slate-100"><Menu className="h-5 w-5" /></button></div>
        </header>
        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 flex w-72 flex-col justify-between bg-white p-4 shadow-xl">
              <div><div className="mb-6 flex items-center justify-between"><Logo /><button aria-label="Close menu" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>{links}</div>{account}
            </div>
          </div>)}
        <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-slate-500">{description}</p>}
      </div>{action}
    </div>
  );
}
