import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/shell";
import { StatCard } from "@/components/dashboard/stat-card";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };
export default async function Page() {
  await requireAdminPage();
  const [orgs, users, events, regs, suspended] = await Promise.all([db.organization.count(), db.user.count(), db.event.count(), db.registration.count({ where: { status: "CONFIRMED" } }), db.organization.count({ where: { status: "SUSPENDED" } })]);
  return (<><PageHeader title="Platform overview" />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><StatCard label="Organizations" value={orgs} hint={`${suspended} suspended`} /><StatCard label="Users" value={users} /><StatCard label="Events" value={events} /><StatCard label="Registrations" value={regs} /></div></>);
}
