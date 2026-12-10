import Link from "next/link";
import { Plus, CalendarDays, Rocket, Users } from "lucide-react";
import { requireOrgPage } from "@/lib/auth";
import { orgOverview } from "@/lib/analytics";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrendChart } from "@/components/dashboard/charts";
import { Badge, EmptyState } from "@/components/ui";
import { CollapsibleCard } from "@/components/dashboard/collapsible-card";
import { statusTone } from "@/lib/utils";
import { formatDate, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function Overview() {
  const user = await requireOrgPage();
  const o = await orgOverview(user.organizationId);
  const last30 = o.trend.reduce((a, t) => a + t.registrations, 0);
  const newBtn = <Link href="/dashboard/events/new" className="glow-btn inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-4 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Create event</Link>;
  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-300">Welcome back</p>
          <h1 className="font-display mt-2 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Hello, <span className="bg-gradient-to-r from-[#fb923c] via-[#f472b6] to-[#c084fc] bg-clip-text text-transparent">{user.name.split(" ")[0]}</span>
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-slate-500">Here&apos;s what&apos;s happening across your events.</p>
        </div>{newBtn}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total events" value={o.totalEvents} icon={<CalendarDays className="h-5 w-5" />} />
        <StatCard label="Active events" value={o.activeEvents} hint="Published and not yet ended" icon={<Rocket className="h-5 w-5" />} />
        <StatCard label="Total registrations" value={o.totalRegistrations} hint="Confirmed" icon={<Users className="h-5 w-5" />} />
      </div>
      <div className="mt-6 space-y-3">
        <CollapsibleCard title="Registrations, last 30 days" summary={`${last30} confirmed`}>
          <div className="p-4">
            {last30 === 0 ? <EmptyState title="No registrations yet" description="They'll appear here once visitors start signing up." /> : <TrendChart data={o.trend} />}
          </div>
        </CollapsibleCard>
        {([["Upcoming events", o.upcoming, "No upcoming events"], ["Past events", o.past, "No past events"]] as const).map(([title, list, empty]) => (
          <CollapsibleCard key={title} title={title} summary={list.length ? `${list.length} ${list.length === 1 ? "event" : "events"} · next: ${list[0].title}` : empty}>
            {list.length === 0 ? <EmptyState title={empty} /> : <ul className="divide-y divide-slate-100">
              {list.map((e) => (
                <li key={e.id}><Link href={`/dashboard/events/${e.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50">
                  <div className="min-w-0"><p className="truncate font-medium text-slate-900">{e.title}</p><p className="text-xs text-slate-500">{formatDate(e.startAt, e.timezone)} · {e._count.registrations} registered</p></div>
                  <Badge tone={statusTone(e.status)}>{e.status}</Badge></Link></li>))}
            </ul>}
          </CollapsibleCard>))}
        <CollapsibleCard title="Recent registrations" summary={o.recent[0] ? `Latest: ${o.recent[0].name} · ${o.recent[0].event.title}` : "No registrations yet"}>
          {o.recent.length === 0 ? <EmptyState title="No registrations yet" /> : (
            <>
              <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-2">Attendee</th><th className="px-5 py-2">Event</th><th className="hidden px-5 py-2 sm:table-cell">Ticket</th><th className="px-5 py-2">When</th></tr></thead>
                <tbody className="divide-y divide-slate-100">{o.recent.map((r) => (
                  <tr key={r.id}><td className="px-5 py-3"><p className="font-medium">{r.name}</p><p className="text-xs text-slate-500">{r.email}</p></td>
                    <td className="px-5 py-3">{r.event.title}</td><td className="hidden px-5 py-3 sm:table-cell">{r.ticketCategory.name}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDateTime(r.createdAt)}</td></tr>))}</tbody></table></div>
              <div className="border-t border-slate-200 px-5 py-3 text-right"><Link className="text-sm font-semibold text-indigo-600 hover:underline" href="/dashboard/participants">View all participants →</Link></div>
            </>)}
        </CollapsibleCard>
      </div>
    </>
  );
}
