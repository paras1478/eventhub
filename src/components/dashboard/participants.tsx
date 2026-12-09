"use client";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Download, Eye, RotateCcw, Search, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/client-api";
import { Badge, Button, Card, ConfirmDialog, EmptyState, ErrorState, Input, Modal, Select, Skeleton } from "@/components/ui";
import { statusTone } from "@/lib/utils";
import { formatDateTime } from "@/lib/utils";

type Reg = { id: string; code: string; name: string; email: string; phone: string | null; status: string; createdAt: string; event: { id: string; title: string }; ticketCategory: { id: string; name: string } };
type Detail = Reg & { answers: Record<string, string | string[]>; formSchemaSnapshot?: { key: string; label: string }[] | null; event: Reg["event"] & { formFields: { key: string; label: string }[] } };
type EventOpt = { id: string; title: string; tickets: { id: string; name: string }[] };

export function Participants({ fixedEventId, events }: { fixedEventId?: string; events: EventOpt[] }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ q: "", eventId: fixedEventId ?? "", status: "", ticketCategoryId: "", from: "", to: "" });
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<string | null>(null);
  const [cancel, setCancel] = useState<Reg | null>(null);
  const set = (p: Partial<typeof f>) => { setF((x) => ({ ...x, ...p })); setPage(1); };
  const tickets = events.find((e) => e.id === f.eventId)?.tickets ?? [];
  const qs = new URLSearchParams({ ...f, page: String(page), pageSize: "15" });
  for (const [k, v] of [...qs]) if (!v) qs.delete(k);

  const list = useQuery({ queryKey: ["registrations", qs.toString()], placeholderData: keepPreviousData,
    queryFn: () => api<{ registrations: Reg[]; total: number; pageSize: number }>(`/api/registrations?${qs}`) });
  const one = useQuery({ queryKey: ["registration", detail], enabled: !!detail, queryFn: () => api<{ registration: Detail }>(`/api/registrations/${detail}`) });
  const status = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api(`/api/registrations/${id}/status`, { method: "PATCH", body: { status } }),
    onSuccess: () => { toast.success("Registration updated"); qc.invalidateQueries({ queryKey: ["registrations"] }); qc.invalidateQueries({ queryKey: ["registration"] }); setCancel(null); },
    onError: (e: Error) => { toast.error(e.message); setCancel(null); },
  });

  const exportQs = new URLSearchParams(f); for (const [k, v] of [...exportQs]) if (!v || k === "eventId") exportQs.delete(k);
  const d = list.data;
  const dr = one.data?.registration;

  return (
    <div className="space-y-4">
      <Card className="p-4"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="relative sm:col-span-2"><Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" /><Input className="pl-9" placeholder="Search name, email, phone, ID…" value={f.q} onChange={(e) => set({ q: e.target.value })} /></div>
        {!fixedEventId && <Select value={f.eventId} onChange={(e) => set({ eventId: e.target.value, ticketCategoryId: "" })}><option value="">All events</option>{events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</Select>}
        <Select value={f.ticketCategoryId} disabled={!f.eventId} onChange={(e) => set({ ticketCategoryId: e.target.value })} title={f.eventId ? "" : "Choose an event first"}><option value="">All tickets</option>{tickets.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</Select>
        <Select value={f.status} onChange={(e) => set({ status: e.target.value })}><option value="">All statuses</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option></Select>
        <div className="flex min-w-0 gap-2 sm:col-span-2 [&>input]:min-w-0"><Input type="date" aria-label="From date" value={f.from} onChange={(e) => set({ from: e.target.value })} /><Input type="date" aria-label="To date" value={f.to} onChange={(e) => set({ to: e.target.value })} /></div>
      </div></Card>
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>{d ? `${d.total} participant${d.total === 1 ? "" : "s"}` : " "}</span>
        {f.eventId ? <a href={`/api/events/${f.eventId}/registrations/export?${exportQs}`}><Button size="sm" variant="outline"><Download className="h-4 w-4" />Export CSV</Button></a>
          : <span className="text-xs">Select an event to export its participants</span>}
      </div>

      <Card>
        {list.error ? <div className="p-4"><ErrorState message={(list.error as Error).message} onRetry={() => list.refetch()} /></div>
          : list.isLoading ? <div className="space-y-3 p-5">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
          : !d?.registrations.length ? <EmptyState icon={<Users className="h-6 w-6" />} title="No participants found" description="Registrations appear here as soon as visitors sign up." />
          : (<div className="max-h-[70vh] overflow-auto"><table className="w-full min-w-[820px] text-left text-sm">
            <thead className="sticky top-0 z-10 bg-[#2b2338]/95 backdrop-blur"><tr>{["Participant", "Event & ticket", "Phone", "Registered", "Status", ""].map((h, i) => <th key={h || i} className={`whitespace-nowrap border-b border-slate-200 px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500 ${i === 5 ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100">{d.registrations.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-[#a855f7]/10">
                <td className="px-5 py-3.5"><div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-xs font-bold text-white">{r.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
                  <div className="min-w-0"><p className="truncate font-semibold">{r.name}</p><p className="truncate text-xs text-slate-500">{r.email}</p><p className="font-mono text-[11px] text-slate-400">{r.code}</p></div></div></td>
                <td className="px-5 py-3.5"><p className="font-medium">{r.event.title}</p><span className="mt-1 inline-block rounded-full bg-[#a855f7]/15 px-2 py-0.5 text-[11px] font-semibold text-[#a855f7]">{r.ticketCategory.name}</span></td>
                <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">{r.phone ?? "—"}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDateTime(r.createdAt)}</td>
                <td className="px-5 py-3.5"><Badge tone={statusTone(r.status)}>{r.status === "CONFIRMED" ? "Confirmed" : "Cancelled"}</Badge></td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right"><div className="inline-flex items-center gap-1">
                  <button type="button" onClick={() => setDetail(r.id)} title="View details" aria-label={`View ${r.name}`} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#a855f7]"><Eye className="h-4 w-4" /></button>
                  {r.status === "CONFIRMED"
                    ? <button type="button" onClick={() => setCancel(r)} title="Cancel registration" aria-label={`Cancel ${r.name}`} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-500"><Ban className="h-4 w-4" /></button>
                    : <button type="button" onClick={() => status.mutate({ id: r.id, status: "CONFIRMED" })} title="Reconfirm registration" aria-label={`Reconfirm ${r.name}`} className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-emerald-500/10 hover:text-emerald-500"><RotateCcw className="h-4 w-4" /></button>}
                </div></td></tr>))}</tbody></table></div>)}
      </Card>
      {d && d.total > d.pageSize && (
        <div className="flex items-center justify-between text-sm text-slate-500"><span>Page {page} of {Math.ceil(d.total / d.pageSize)}</span>
          <div className="flex gap-2"><Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button size="sm" variant="outline" disabled={page * d.pageSize >= d.total} onClick={() => setPage(page + 1)}>Next</Button></div></div>)}

      <Modal open={!!detail} onClose={() => setDetail(null)} title="Participant details">
        {one.isLoading || !dr ? <Skeleton className="h-40 w-full" /> : (
          <dl className="space-y-3 text-sm">
            {[["Registration ID", dr.code], ["Event", dr.event.title], ["Ticket", dr.ticketCategory.name], ["Registered", formatDateTime(dr.createdAt)], ["Status", dr.status]].map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-slate-500">{k}</dt><dd className="font-medium">{v}</dd></div>)}
            <hr />{(dr.formSchemaSnapshot ?? dr.event.formFields).map((fl) => { const v = dr.answers[fl.key]; return <div key={fl.key} className="flex justify-between gap-4"><dt className="text-slate-500">{fl.label}</dt><dd className="max-w-[60%] break-words text-right font-medium">{Array.isArray(v) ? v.join(", ") || "—" : v || "—"}</dd></div>; })}
          </dl>)}
      </Modal>
      <ConfirmDialog open={!!cancel} danger title="Cancel this registration?" message={<>This frees the seat for <b>{cancel?.name}</b> ({cancel?.code}). You can reconfirm later if a seat is available.</>}
        confirmLabel="Cancel registration" loading={status.isPending} onConfirm={() => cancel && status.mutate({ id: cancel.id, status: "CANCELLED" })} onClose={() => setCancel(null)} />
    </div>
  );
}
