import { notFound } from "next/navigation";
import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { db } from "@/lib/db";
import { readPageConfig } from "@/lib/page-config";
import { toFieldDefs, getConfirmedCounts } from "@/lib/registration";
import { computeAvailability } from "@/lib/availability";
import { toLandingEvent } from "@/lib/landing-data";
import { LiveFrame } from "@/components/events/live-frame";

export const dynamic = "force-dynamic";
// Rendered inside the page builder's <iframe> so the preview uses real viewport widths (desktop / tablet / mobile).
// Owner-only: ownership is re-checked on the server; it never serves another organization's event.
export default async function BuilderPreview({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const { id } = await params;
  if (!(await db.event.findFirst({ where: { id, organizationId: u.organizationId }, select: { id: true } }))) notFound(); // foreign / unknown id -> 404, never 500
  const e = await getOwnedEvent(id, u.organizationId);
  const org = await db.organization.findUniqueOrThrow({ where: { id: u.organizationId }, select: { name: true, logoUrl: true, website: true } });
  const availability = computeAvailability({ ...e, status: "PUBLISHED", registrationClosed: false, tickets: e.ticketCategories, counts: await getConfirmedCounts(e.id) });
  return <LiveFrame event={toLandingEvent({ ...e, organization: org })} page={readPageConfig(e.page)} fields={toFieldDefs(e.formFields)} availability={availability} />;
}
