"use client";
import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, CalendarDays } from "lucide-react";
import { api } from "@/lib/client-api";
import { Badge, Card, EmptyState, ErrorState, Input, Skeleton, Button } from "@/components/ui";
import { statusTone } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils";

type Ev = { id: string; title: string; slug: string; status: string; startAt: string; timezone: string; bannerUrl: string | null; _count: { registrations: number }; registrationClosed: boolean };

const GROUPS = [["PUBLISHED", "Published events"], ["DRAFT", "Draft events"], ["CANCELLED", "Cancelled events"], ["TAKEN_DOWN", "Taken down events"]] as const;

export function EventsList() {
  const [q, setQ] = useState(""); const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["events", q, page],
    queryFn: () => api<{ events: Ev[]; total: number; pageSize: number }>(`/api/events?${new URLSearchParams({ q, page: String(page), pageSize: "50" })}`),
  });
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Search events…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
      </div>
      {error ? <ErrorState message={(error as Error).message} onRetry={() => refetch()} /> : isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : !data?.events.length ? (
        <Card><EmptyState icon={<CalendarDays className="h-6 w-6" />} title={q ? "No events match your search" : "No events yet"} description={q ? undefined : "Create your first event to get started."}
          action={!q ? <Link href="/dashboard/events/new"><Button>Create event</Button></Link> : undefined} /></Card>
      ) : (
        <>
          {GROUPS.map(([st, heading]) => {
            const list = data.events.filter((e) => e.status === st);
            if (!list.length) return null;
            return (
              <section key={st} aria-labelledby={`h-${st}`}>
                <h2 id={`h-${st}`} className="mb-3 flex items-center gap-2 text-lg font-bold">{heading}<span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500">{list.length}</span></h2>
                <div className="grid gap-3">{list.map((e) => (
            <Link key={e.id} href={`/dashboard/events/${e.id}`}>
              <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-md">
                <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-indigo-100 to-violet-100 sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {e.bannerUrl && <img src={e.bannerUrl} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1"><p className="truncate font-semibold text-slate-900">{e.title}</p>
                  <p className="text-sm text-slate-500">{formatDateTime(e.startAt, e.timezone)}</p></div>
                <div className="text-right"><Badge tone={statusTone(e.status)}>{e.status === "TAKEN_DOWN" ? "TAKEN DOWN" : e.status}</Badge>
                  <p className="mt-1 text-xs text-slate-500">{e._count.registrations} registered{e.registrationClosed ? " · closed" : ""}</p></div>
              </Card></Link>))}</div>
              </section>);
          })}
          {data.total > data.pageSize && (
            <div className="flex items-center justify-between text-sm text-slate-500">
              <span>Page {page} of {Math.ceil(data.total / data.pageSize)}</span>
              <div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
                <Button size="sm" variant="outline" disabled={page * data.pageSize >= data.total} onClick={() => setPage(page + 1)}>Next</Button></div></div>)}
        </>)}
    </div>
  );
}
