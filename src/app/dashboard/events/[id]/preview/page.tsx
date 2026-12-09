import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { db } from "@/lib/db";
import { readPageConfig } from "@/lib/page-config";
import { toFieldDefs, getConfirmedCounts } from "@/lib/registration";
import { computeAvailability } from "@/lib/availability";
import { toLandingEvent } from "@/lib/landing-data";
import { EventLanding } from "@/components/event-page/landing";

export const dynamic = "force-dynamic";
// Owner-only preview of a draft (or published) event, rendered exactly like the public page.
export default async function Preview({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  const org = await db.organization.findUniqueOrThrow({ where: { id: u.organizationId }, select: { name: true, logoUrl: true, website: true } });
  const availability = computeAvailability({ ...e, status: "PUBLISHED", registrationClosed: false, tickets: e.ticketCategories, counts: await getConfirmedCounts(e.id) });
  return (
    <div className="-mx-4 -my-4 overflow-hidden rounded-xl border border-slate-200 sm:-mx-6 sm:-my-6 lg:-mx-8 lg:-my-8">
      <EventLanding preview event={toLandingEvent({ ...e, organization: org })} page={readPageConfig(e.page)} fields={toFieldDefs(e.formFields)} availability={availability} />
    </div>
  );
}
