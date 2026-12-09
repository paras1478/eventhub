import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/shell";
import { Badge, Card } from "@/components/ui";
import { formatDate } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireAdminPage();
  const users = await db.user.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { organization: { select: { name: true } } } });
  return (<><PageHeader title="Users" /><Card><div className="overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Name", "Email", "Role", "Organization", "Joined"].map((h) => <th key={h} className="px-4 py-2.5">{h}</th>)}</tr></thead>
    <tbody className="divide-y divide-slate-100">{users.map((u) => (<tr key={u.id}><td className="px-4 py-3 font-medium">{u.name}</td><td className="px-4 py-3">{u.email}</td>
      <td className="px-4 py-3"><Badge tone={u.role === "PLATFORM_ADMIN" ? "indigo" : "slate"}>{u.role.replace("_", " ")}</Badge></td><td className="px-4 py-3">{u.organization?.name ?? "—"}</td><td className="px-4 py-3">{formatDate(u.createdAt)}</td></tr>))}</tbody></table></div></Card></>);
}
