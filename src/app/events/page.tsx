import Link from "next/link";
import { CalendarDays, MapPin, Search, FileEdit, Sparkles } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/auth/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatDate } from "@/lib/utils";
import { coverFor } from "@/lib/event-covers";

export const metadata = { title: "Browse events" };
export const dynamic = "force-dynamic";

const field = "h-11 rounded-xl border border-slate-200 bg-slate-100 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40";
// Cycle accent colours so cards feel varied but consistent.
const ACCENTS = ["from-purple-500 to-pink-500", "from-[#ff6b6b] to-[#ff9f43]", "from-pink-500 to-orange-400", "from-violet-500 to-fuchsia-500", "from-[#ff9f43] to-[#facc15]"];

function href(p: { q?: string; category?: string; when?: string }) {
  const qs = new URLSearchParams();
  if (p.q) qs.set("q", p.q);
  if (p.category) qs.set("category", p.category);
  if (p.when) qs.set("when", p.when);
  const t = qs.toString();
  return t ? `/events?${t}` : "/events";
}

export default async function Browse({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; when?: string }> }) {
  const { q, category, when } = await searchParams;
  const now = new Date();
  const user = await getCurrentUser();
  const where: Prisma.EventWhereInput = {
    status: "PUBLISHED", endAt: { gte: now }, organization: { status: "ACTIVE" },
    ...(q && { title: { contains: q.slice(0, 100), mode: "insensitive" } }),
    ...(category && { category: { slug: category } }),
    ...(when === "today" && { startAt: { lte: new Date(new Date(now).setHours(23, 59, 59, 999)) } }),
    ...(when === "week" && { startAt: { lte: new Date(now.getTime() + 7 * 86_400_000) } }),
    ...(when === "month" && { startAt: { lte: new Date(now.getTime() + 31 * 86_400_000) } }),
  };
  const [events, categories, drafts] = await Promise.all([
    db.event.findMany({ where, orderBy: { startAt: "asc" }, take: 60, include: { organization: { select: { name: true } }, category: true } }),
    db.eventCategory.findMany({ orderBy: { name: "asc" } }),
    // Unpublished events are never public. A signed-in organizer just sees their OWN unpublished events here, privately.
    user?.organizationId
      ? db.event.findMany({ where: { organizationId: user.organizationId, status: { not: "PUBLISHED" } }, orderBy: { createdAt: "desc" }, take: 6, select: { id: true, title: true, status: true, startAt: true, timezone: true } })
      : Promise.resolve([]),
  ]);
  return (
    <div className="min-h-screen">
      <header className="glass-header sticky top-0 z-30 border-b border-slate-200">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3"><Logo />
          <nav className="flex items-center gap-2 text-sm"><ThemeToggle />
            {user ? <Link href={user.role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard"} className="glow-btn rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-5 py-2.5 font-semibold text-white">Dashboard</Link> : <>
              <Link href="/login" className="rounded-full px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-100">Sign in</Link>
              <Link href="/signup" className="glow-btn rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-5 py-2.5 font-semibold text-white">Sign up as organizer</Link></>}
          </nav></div>
      </header>

      <section className="hero-bg relative overflow-hidden">
        <div className="grid-dots absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-6xl px-4 py-12 text-white">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-orange-300"><Sparkles className="h-3.5 w-3.5" />{events.length} upcoming {events.length === 1 ? "event" : "events"}</span>
          <h1 className="font-display mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Upcoming <span className="bg-gradient-to-r from-orange-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">events</span></h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500">No account needed to attend. Open an event and register. Hosting an event? <Link className="font-semibold text-pink-300 underline-offset-2 hover:underline" href="/signup">Create an organization account</Link>.</p>

          <div className="mt-6 space-y-4">
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-orange-300">Categories</h2>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const on = (category ?? "") === c.slug;
                  return <Link key={c.slug || "all"} href={href({ q, category: on ? "" : c.slug, when })} aria-current={on ? "true" : undefined} title={on ? "Click again to clear" : undefined}
                    className={`shine-sweep rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-transparent bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white shadow-lg shadow-pink-500/30" : "border-white/20 bg-white/5 text-white/80 hover:border-pink-300/60 hover:bg-white/10 hover:text-white"}`}>{c.name}</Link>;
                })}
              </div>
            </div>
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-widest text-orange-300">When</h2>
              <div role="group" aria-label="Filter by date" className="inline-flex max-w-full flex-wrap gap-1 rounded-full border border-white/15 bg-white/5 p-1 shadow-inner shadow-black/20 backdrop-blur">
                {([["", "Any date"], ["today", "Today"], ["week", "Next 7 days"], ["month", "Next 30 days"]] as const).map(([v, label]) => {
                  const on = (when ?? "") === v;
                  return <Link key={v || "any"} href={href({ q, category, when: v })} aria-current={on ? "true" : undefined}
                    className={`shine-sweep inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${on ? "bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#ff9f43] text-white shadow-lg shadow-pink-500/30" : "text-white/75 hover:bg-white/10 hover:text-white"}`}><CalendarDays className="h-4 w-4" />{label}</Link>;
                })}
              </div>
            </div>
          </div>

          <form className="mt-8 flex flex-col gap-3 sm:flex-row" role="search">
            <div className="relative flex-1"><span className="sr-only">Search events</span><Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" /><input name="q" defaultValue={q} placeholder="Search by event name…" className={`${field} w-full pl-9`} /></div>
            {category && <input type="hidden" name="category" value={category} />}
            {when && <input type="hidden" name="when" value={when} />}
            <button className="glow-btn h-11 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-6 text-sm font-semibold text-white">Search</button>
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        {drafts.length > 0 && (
          <section className="mt-8 rounded-2xl border border-orange-500/30 bg-orange-500/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold"><FileEdit className="h-4 w-4 text-orange-400" />Your unpublished events <span className="font-normal text-slate-500">(only you can see these. Publish an event to list it here for everyone)</span></p>
            <ul className="mt-3 flex flex-wrap gap-2">{drafts.map((d) => (
              <li key={d.id}><Link href={`/dashboard/events/${d.id}`} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm hover:border-orange-400/60">
                <span className="font-medium">{d.title}</span><span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-orange-400">{d.status === "DRAFT" ? "Draft" : d.status.replace("_", " ").toLowerCase()}</span></Link></li>))}</ul>
          </section>)}

        {events.length === 0 ? <p className="mt-16 text-center text-slate-500">No events found. Try different filters.</p> : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{events.map((e, i) => (
            <Link key={e.id} href={`/event/${e.slug}`} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-pink-400/50 hover:shadow-xl hover:shadow-black/30">
              <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${ACCENTS[i % ACCENTS.length]}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={e.bannerUrl || coverFor(e.category?.name, e.id)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#171321]/70 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">{e.category?.name ?? "Event"}</span></div>
              <div className="p-4"><p className="text-xs font-medium text-indigo-600">{e.organization.name}</p>
                <h2 className="font-display mt-1 text-lg font-semibold text-slate-900 group-hover:text-pink-400">{e.title}</h2>
                {e.shortDescription && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{e.shortDescription}</p>}
                <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><CalendarDays className="h-3.5 w-3.5 text-orange-400" />{formatDate(e.startAt, e.timezone)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><MapPin className="h-3.5 w-3.5 text-pink-400" />{e.mode === "ONLINE" ? "Online" : e.city ?? e.venue ?? "TBA"}</p></div>
            </Link>))}</div>)}
      </main>
    </div>
  );
}
