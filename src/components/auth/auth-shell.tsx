import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { CalendarDays, CheckCircle2, Star } from "lucide-react";

export function Logo({ className = "", light = false, iconOnly = false }: { className?: string; light?: boolean; iconOnly?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 text-lg font-bold tracking-tight ${light ? "text-white" : "text-slate-900"} ${className}`}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-600/30"><CalendarDays className="h-5 w-5" /></span>
      {!iconOnly && "EventHub"}
    </Link>
  );
}

const perks = ["Launch an event page in minutes", "Custom registration forms & ticket capacity", "Live attendee dashboard and CSV export"];

export function AuthShell({ title, subtitle, children, footer, wide, topAction, hideTheme }: { hideTheme?: boolean; title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean; topAction?: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hero-bg relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex">
        <div className="grid-dots absolute inset-0 opacity-60" /><div className="absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" /><div className="absolute -left-16 bottom-10 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />
        <Logo light className="relative" />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight">Run better events, <span className="bg-gradient-to-r from-orange-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">without the busywork.</span></h2>
          <ul className="mt-8 space-y-3">
            {perks.map((p) => <li key={p} className="flex items-center gap-3 text-slate-500"><CheckCircle2 className="h-5 w-5 shrink-0 text-indigo-300" />{p}</li>)}
          </ul>
        </div>
        <div className="relative rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
          <div className="flex gap-0.5 text-amber-300">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</div>
          <p className="mt-2 text-sm text-slate-700">“We went from spreadsheets to a live registration page in an afternoon.”</p>
          <p className="mt-2 text-xs text-slate-400">Community organizer, Tech Club</p>
        </div>
      </aside>
      <main className="relative flex flex-col items-center justify-center bg-transparent px-4 py-10">
        {!hideTheme && <ThemeToggle className="absolute right-4 top-4" />}
        <div className={`mb-6 flex w-full items-center ${wide ? "max-w-2xl" : "max-w-md"} ${topAction ? "justify-between" : "justify-center lg:hidden"}`}>
          <span className={topAction ? "lg:hidden" : ""}><Logo /></span>
          {topAction}
        </div>
        <div className={`w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl shadow-black/40 sm:p-8`}>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-5 text-sm text-slate-600">{footer}</div>}
      </main>
    </div>
  );
}
