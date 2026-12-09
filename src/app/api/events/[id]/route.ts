import { route, parseBody, conflict } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { eventDataFromInput, getOwnedEvent, requestedSlug } from "@/lib/events";
import { uniqueEventSlug } from "@/lib/slug";

export const GET = route(async (_, { params }) => {
  const u = await requireOrgUser();
  return { event: await getOwnedEvent((await params).id, u.organizationId) };
});

export const PATCH = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const d = await parseBody(req, eventSchema);
  const wanted = requestedSlug(d);
  let slug = ev.slug;
  // Slug can change only while unpublished, so shared public links never break.
  if (wanted && wanted !== ev.slug) {
    if (ev.status === "PUBLISHED") throw conflict("Unpublish the event before changing its URL");
    slug = await uniqueEventSlug(wanted, ev.id);
    if (slug !== wanted) throw conflict("That URL is already taken");
  }
  const event = await db.event.update({ where: { id: ev.id }, data: { ...eventDataFromInput(d), slug } });
  await logActivity(u.id, "event.updated", "Event", ev.id);
  return { event };
});

export const DELETE = route(async (_, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  await db.event.delete({ where: { id: ev.id } }); // cascades tickets, fields, registrations
  await logActivity(u.id, "event.deleted", "Event", ev.id, { title: ev.title });
  return { ok: true };
});
