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
  const orgs = await db.organization.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { _count: { select: { events: true } } } });
  return (<><PageHeader title="Organizations" /><Card>{orgs.length === 0 ? <EmptyState title="No organizations yet" /> : <div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Name", "Email", "Events", "Joined", "Status", ""].map((h) => <th key={h} className="px-4 py-2.5">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-slate-100">{orgs.map((o) => (<tr key={o.id}><td className="px-4 py-3 font-medium">{o.name}</td><td className="px-4 py-3">{o.email}</td><td className="px-4 py-3">{o._count.events}</td><td className="px-4 py-3">{formatDate(o.createdAt)}</td>
      <td className="px-4 py-3"><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
      <td className="px-4 py-3 text-right">{o.status === "ACTIVE" ? <AdminAction url={`/api/admin/organizations/${o.id}/status`} body={{ status: "SUSPENDED" }} label="Suspend" danger confirm={`Suspend ${o.name}? They won't be able to log in, and their events' public pages stop working.`} />
        : <AdminAction url={`/api/admin/organizations/${o.id}/status`} body={{ status: "ACTIVE" }} label="Activate" confirm={`Re-activate ${o.name}?`} />}</td></tr>))}</tbody></table></div>}</Card></>);
}
