import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/shell";
import { AdminAction } from "@/components/dashboard/admin-actions";
import { Badge, Card, EmptyState } from "@/components/ui";
import { statusTone } from "@/lib/utils";
import { formatDate } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireAdminPage();
  const events = await db.event.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { organization: { select: { name: true } }, _count: { select: { registrations: true } } } });
  return (<><PageHeader title="Events" description="Take down reported or inappropriate events." /><Card>{events.length === 0 ? <EmptyState title="No events yet" /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Event", "Organization", "Date", "Registrations", "Status", ""].map((h) => <th key={h} className="px-4 py-2.5">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-slate-100">{events.map((e) => (<tr key={e.id}><td className="px-4 py-3 font-medium">{e.status === "PUBLISHED" ? <a className="text-indigo-600 hover:underline" href={`/event/${e.slug}`} target="_blank">{e.title}</a> : e.title}</td>
      <td className="px-4 py-3">{e.organization.name}</td><td className="px-4 py-3">{formatDate(e.startAt, e.timezone)}</td><td className="px-4 py-3">{e._count.registrations}</td><td className="px-4 py-3"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
      <td className="px-4 py-3 text-right">{e.status === "TAKEN_DOWN" ? <AdminAction url={`/api/admin/events/${e.id}/status`} body={{ action: "restore" }} label="Restore" confirm="Restore as a draft? The organizer can then republish." />
        : e.status === "PUBLISHED" ? <AdminAction url={`/api/admin/events/${e.id}/status`} body={{ action: "take_down" }} label="Take down" danger confirm={`Take down "${e.title}"? The public page is removed immediately.`} /> : null}</td></tr>))}</tbody></table></div>}</Card></>);
}
