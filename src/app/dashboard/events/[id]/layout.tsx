import { notFound } from "next/navigation";
import { requireOrgPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { EventWorkspaceNav } from "@/components/events/workspace-nav";

export default async function EventLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const { id } = await params;
  const ev = await db.event.findFirst({
    where: { id, organizationId: u.organizationId }, // ownership enforced here for every workspace page
    select: { id: true, title: true, slug: true, status: true, registrationClosed: true, _count: { select: { ticketCategories: true } } },
  });
  if (!ev) notFound();
  return <EventWorkspaceNav event={{ ...ev, tickets: ev._count.ticketCategories }}>{children}</EventWorkspaceNav>;
}
