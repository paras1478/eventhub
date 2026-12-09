import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/shell";
import { Card, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireAdminPage();
  const logs = await db.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { user: { select: { email: true } } } });
  return (<><PageHeader title="Platform activity" description="Latest 100 events." /><Card>{logs.length === 0 ? <EmptyState title="No activity yet" /> : <ul className="divide-y divide-slate-100">{logs.map((l) => (
    <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm"><span><code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{l.action}</code> <span className="text-slate-500">{l.user?.email ?? "system"}{l.entityType ? ` · ${l.entityType}` : ""}</span></span><span className="text-xs text-slate-400">{formatDateTime(l.createdAt)}</span></li>))}</ul>}</Card></>);
}
