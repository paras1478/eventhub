import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { Participants } from "@/components/dashboard/participants";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  return <Participants fixedEventId={e.id} events={[{ id: e.id, title: e.title, tickets: e.ticketCategories.map((t) => ({ id: t.id, name: t.name })) }]} />;
}
