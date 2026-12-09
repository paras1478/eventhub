import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { EventForm } from "@/components/events/event-form";
import { toLocalInput } from "@/lib/utils";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  return <EventForm eventId={e.id} published={e.status === "PUBLISHED"} initial={{
    title: e.title, slug: e.slug, shortDescription: e.shortDescription ?? "", description: e.description ?? "", categoryId: e.categoryId ?? "",
    bannerUrl: e.bannerUrl ?? "", logoUrl: e.logoUrl ?? "", startAt: toLocalInput(e.startAt.toISOString()), endAt: toLocalInput(e.endAt.toISOString()),
    timezone: e.timezone, mode: e.mode, venue: e.venue ?? "", address: e.address ?? "", city: e.city ?? "", state: e.state ?? "", country: e.country ?? "",
    meetingUrl: e.meetingUrl ?? "", organizerName: e.organizerName, contactEmail: e.contactEmail, contactPhone: e.contactPhone ?? "",
    registrationStartsAt: toLocalInput(e.registrationStartsAt?.toISOString()), registrationEndsAt: toLocalInput(e.registrationEndsAt?.toISOString()),
    maxRegistrations: e.maxRegistrations ?? ("" as const),
    pincode: e.pincode ?? "", tags: e.tags, promoVideoUrl: e.promoVideoUrl ?? "", galleryUrls: e.galleryUrls,
  }} />;
}
