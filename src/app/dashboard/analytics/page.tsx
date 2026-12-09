import Link from "next/link";
import { Activity, ArrowDownRight, ArrowUpRight, CalendarCheck, Radio, Trophy, Users } from "lucide-react";
import { requireOrgPage } from "@/lib/auth";
import { orgOverview } from "@/lib/analytics";
import { PageHeader } from "@/components/dashboard/shell";
import { BarsChart, Sparkline, TrendChart } from "@/components/dashboard/charts";
import { Card, EmptyState } from "@/components/ui";
import { CollapsibleCard } from "@/components/dashboard/collapsible-card";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

function Delta({ now, before }: { now: number; before: number }) {
  if (before === 0 && now === 0) return <span className="text-xs text-slate-500">No change vs previous 7 days</span>;
  const pct = before === 0 ? 100 : Math.round(((now - before) / before) * 100);
  const up = pct >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${up ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-400"}`}>
      <Icon className="h-3.5 w-3.5" />{Math.abs(pct)}%<span className="font-normal text-slate-500">&nbsp;vs previous 7 days</span>
    </span>
  );
}

export default async function Page() {
  const u = await requireOrgPage();
  const o = await orgOverview(u.organizationId);
  const series = o.trend.map((t) => t.registrations);
  const last30 = sum(series);
  const last7 = sum(series.slice(-7)), prev7 = sum(series.slice(-14, -7));
  const best = o.performance.length ? [...o.performance].sort((a, b) => b.registrations - a.registrations)[0] : null;
  const avgFill = (() => { const f = o.performance.filter((p) => p.utilization != null); return f.length ? Math.round(sum(f.map((p) => p.utilization!)) / f.length) : null; })();
  const updated = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

  const kpis = [
    { label: "Total registrations", value: o.totalRegistrations, icon: Users, grad: "from-purple-500 to-fuchsia-500", line: "#a855f7", spark: series, delta: <Delta now={last7} before={prev7} /> },
    { label: "Last 30 days", value: last30, icon: Activity, grad: "from-[#ff6b6b] to-[#ff9f43]", line: "#ff6b6b", spark: series, delta: <span className="text-xs text-slate-500">{last7} in the last 7 days</span> },
    { label: "Active events", value: o.activeEvents, icon: Radio, grad: "from-pink-500 to-rose-500", line: "#ec4899", spark: null, delta: <span className="text-xs text-slate-500">{o.totalEvents} {o.totalEvents === 1 ? "event" : "events"} in total</span> },
    { label: "Average seats filled", value: avgFill == null ? "–" : `${avgFill}%`, icon: CalendarCheck, grad: "from-[#ff9f43] to-[#facc15]", line: "#ff9f43", spark: null, delta: <span className="text-xs text-slate-500">across events with a seat limit</span> },
  ];

  return (<>
    <PageHeader title="Analytics" description={`Live numbers from your registrations. Updated ${updated} IST.`} />

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <Card key={k.label} className="card-shine relative overflow-hidden p-5">
          <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${k.grad}`} />
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{k.label}</p>
            <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${k.grad} text-white shadow-lg`}><k.icon className="h-5 w-5" /></span>
          </div>
          <p className="font-heading mt-3 text-4xl font-bold tracking-tight">{k.value}</p>
          <div className="mt-2 flex min-h-[24px] items-center">{k.delta}</div>
          {k.spark && <div className="-mx-1 mt-3"><Sparkline data={k.spark} color={k.line} /></div>}
        </Card>))}
    </div>

    <div className="mt-6 space-y-3">
      <CollapsibleCard title="Registration trend" summary={`${last30} confirmed in the last 30 days`}>
        <div className="p-4">{last30 ? <TrendChart data={o.trend} /> : <EmptyState title="No registrations in the last 30 days" />}</div>
      </CollapsibleCard>

      <CollapsibleCard title="Top event" summary={best && best.registrations > 0 ? `${best.title} · ${best.registrations} ${best.registrations === 1 ? "registration" : "registrations"}` : "No registrations yet"}>
        <div className="p-5">
          {best && best.registrations > 0 ? (
            <div className="rounded-2xl bg-gradient-to-br from-purple-500/20 via-pink-500/15 to-orange-400/15 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-[#ff9f43] to-[#facc15] text-white shadow-lg shadow-orange-500/30"><Trophy className="h-5 w-5" /></span>
              <Link href={`/dashboard/events/${best.id}`} className="font-heading mt-4 block text-xl font-bold leading-snug hover:underline">{best.title}</Link>
              <p className="mt-2 text-sm text-slate-500"><b className="text-slate-900">{best.registrations}</b> {best.registrations === 1 ? "registration" : "registrations"}{best.capacity != null ? ` of ${best.capacity} seats` : ""}</p>
              {best.utilization != null && (
                <div className="mt-3 h-2 rounded-full bg-slate-200/60"><div className="h-2 rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#ff9f43]" style={{ width: `${Math.min(100, best.utilization)}%` }} /></div>)}
            </div>
          ) : <EmptyState title="No registrations yet" />}
        </div>
      </CollapsibleCard>

      <CollapsibleCard title="Registrations per event" summary={`${o.performance.length} ${o.performance.length === 1 ? "event" : "events"}`}>
        <div className="p-4">{o.performance.length ? <BarsChart data={o.performance} /> : <EmptyState title="No events yet" />}</div>
      </CollapsibleCard>

      <CollapsibleCard title="Recent activity" summary={o.recent[0] ? `Latest: ${o.recent[0].name} · ${o.recent[0].event.title}` : "Nothing yet"}>
        {o.recent.length === 0 ? <EmptyState title="Nothing yet" /> : (
          <ul className="divide-y divide-slate-100">
            {o.recent.slice(0, 6).map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-xs font-bold text-white">{r.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{r.name}</p>
                  <p className="truncate text-xs text-slate-500">{r.event.title} · {r.ticketCategory.name}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-500">{formatDateTime(r.createdAt, "Asia/Kolkata")}</span>
              </li>))}
          </ul>)}
      </CollapsibleCard>

      <CollapsibleCard title="Capacity utilization" summary={avgFill == null ? "How full each event is" : `Average ${avgFill}% of seats filled`}>
        {o.performance.length === 0 ? <EmptyState title="No events yet" /> : (
          <div className="divide-y divide-slate-100">{o.performance.map((p) => (
            <div key={p.id} className="px-5 py-3.5">
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate font-medium">{p.title}</span>
                <span className="shrink-0 text-slate-500">{p.registrations}{p.capacity != null ? ` / ${p.capacity} · ${p.utilization}%` : ""}</span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-slate-200/50">
                <div className="h-2.5 rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#ff9f43] shadow-[0_0_12px_rgba(236,72,153,.45)]" style={{ width: `${Math.min(100, p.utilization ?? 0)}%` }} />
              </div>
            </div>))}</div>)}
      </CollapsibleCard>
    </div>
  </>);
}
