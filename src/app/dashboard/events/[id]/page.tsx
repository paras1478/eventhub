import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent, publishProblems } from "@/lib/events";
import { getConfirmedCounts } from "@/lib/registration";
import { computeAvailability } from "@/lib/availability";
import { db } from "@/lib/db";
import { StatCard } from "@/components/dashboard/stat-card";
import { BarsChart, TrendChart } from "@/components/dashboard/charts";
import { EventActions } from "@/components/events/event-actions";
import { Card, CardHeader, EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  const counts = await getConfirmedCounts(e.id);
  const a = computeAvailability({ ...e, tickets: e.ticketCategories, counts });
  const problems = await publishProblems(e.id);
  const rows = await db.$queryRaw<{ day: Date; count: bigint }[]>`
    SELECT date_trunc('day', "createdAt") AS day, COUNT(*) AS count FROM "Registration"
    WHERE "eventId" = ${e.id} AND status = 'CONFIRMED' GROUP BY 1 ORDER BY 1`;
  const trend = rows.map((r) => ({ date: r.day.toISOString().slice(0, 10), registrations: Number(r.count) }));
  const seats = a.tickets.reduce((s, t) => s + t.quantity, 0);
  const remaining = a.totalRemaining ?? 0;
  const steps = [
    { done: !!(e.description || e.shortDescription) && !!e.title, label: "Event details", href: `edit` },
    { done: !!e.page && Object.keys(e.page as object).length > 0, label: "Landing page", href: `page` },
    { done: e.formFields.length >= 2, label: "Registration form", href: `form` },
    { done: e.ticketCategories.length > 0, label: "Ticket categories", href: `tickets` },
    { done: e.status === "PUBLISHED", label: "Published", href: `` },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Registrations" value={a.totalTaken} />
        <StatCard label="Seats remaining" value={remaining} hint={`of ${seats} ticket seats${e.maxRegistrations ? ` · limit ${e.maxRegistrations}` : ""}`} />
        <StatCard label="Registration" value={a.open ? "Open" : "Closed"} hint={a.reason ?? "Accepting registrations"} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card><CardHeader title="Registrations per ticket category" />
            {a.tickets.length === 0 ? <EmptyState title="No ticket categories" description="Add some in the Tickets step." /> :
              <div className="divide-y divide-slate-100">{a.tickets.map((t) => (
                <div key={t.id} className="px-5 py-3"><div className="flex justify-between text-sm"><span className="font-medium">{t.name}</span><span className="text-slate-500">{t.taken} / {t.quantity} · {t.remaining} left</span></div>
                  <div className="mt-2 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-indigo-500" style={{ width: `${Math.min(100, (t.taken / t.quantity) * 100)}%` }} /></div></div>))}</div>}
          </Card>
          <Card><CardHeader title="Registrations over time" /><div className="p-4">
            {trend.length === 0 ? <EmptyState title="No registrations yet" /> : <TrendChart data={trend} />}</div></Card>
          {a.tickets.length > 1 && <Card><CardHeader title="Ticket mix" /><div className="p-4"><BarsChart data={a.tickets.map((t) => ({ title: t.name, registrations: t.taken }))} /></div></Card>}
        </div>
        <div className="space-y-6">
          <Card><CardHeader title="Setup checklist" />
            <ul className="divide-y divide-slate-100">{steps.map((s) => (
              <li key={s.label}><Link href={s.href ? `/dashboard/events/${e.id}/${s.href}` : `/dashboard/events/${e.id}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-slate-50">
                {s.done ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-slate-300" />}{s.label}</Link></li>))}</ul></Card>
          <EventActions eventId={e.id} status={e.status} registrationClosed={e.registrationClosed} slug={e.slug} problems={problems} />
        </div>
      </div>
    </div>
  );
}
