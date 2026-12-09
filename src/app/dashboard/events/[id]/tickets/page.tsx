import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { getConfirmedCounts } from "@/lib/registration";
import { TicketsEditor } from "@/components/events/tickets-editor";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  return <TicketsEditor eventId={e.id} maxRegistrations={e.maxRegistrations} taken={await getConfirmedCounts(e.id)}
    initial={e.ticketCategories.map((t) => ({ id: t.id, name: t.name, description: t.description ?? "", quantity: t.quantity, price: t.price }))} />;
}
