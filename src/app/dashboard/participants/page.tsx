import { requireOrgPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/dashboard/shell";
import { Participants } from "@/components/dashboard/participants";
export const metadata = { title: "Participants" };
export default async function Page() {
  const u = await requireOrgPage();
  const events = await db.event.findMany({ where: { organizationId: u.organizationId }, orderBy: { startAt: "desc" }, select: { id: true, title: true, ticketCategories: { select: { id: true, name: true } } } });
  return (<><PageHeader title="Participants" description="Everyone who registered across your events." />
    <Participants events={events.map((e) => ({ id: e.id, title: e.title, tickets: e.ticketCategories }))} /></>);
}
