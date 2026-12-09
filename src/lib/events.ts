import { db } from "./db";
import { notFound } from "./api";
import { slugify } from "./slug";
import type { EventInput } from "./validators";
import { toFieldDefs } from "./registration";
import { FIELD_PRESETS } from "./forms";

/** Organization-level data isolation: an event is only returned if it belongs to the caller's org. 404 (not 403) so IDs can't be probed. */
export async function getOwnedEvent(id: string, organizationId: string) {
  const ev = await db.event.findFirst({
    where: { id, organizationId },
    include: { ticketCategories: { orderBy: { sortOrder: "asc" } }, formFields: { orderBy: { sortOrder: "asc" } }, category: true },
  });
  if (!ev) throw notFound("Event not found");
  return ev;
}

const nz = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);
const dt = (v: string | null | undefined) => (v ? new Date(v) : null);

export function eventDataFromInput(d: EventInput) {
  return {
    title: d.title,
    shortDescription: nz(d.shortDescription), description: nz(d.description),
    categoryId: nz(d.categoryId as string | null), bannerUrl: nz(d.bannerUrl), logoUrl: nz(d.logoUrl),
    startAt: new Date(d.startAt), endAt: new Date(d.endAt), timezone: d.timezone, mode: d.mode,
    venue: nz(d.venue), address: nz(d.address), city: nz(d.city), state: nz(d.state), country: nz(d.country),
    meetingUrl: nz(d.meetingUrl), organizerName: d.organizerName, contactEmail: d.contactEmail, contactPhone: nz(d.contactPhone),
    registrationStartsAt: dt(d.registrationStartsAt as string), registrationEndsAt: dt(d.registrationEndsAt as string),
    pincode: nz(d.pincode), tags: d.tags ?? [], promoVideoUrl: nz(d.promoVideoUrl), galleryUrls: d.galleryUrls ?? [],
    maxRegistrations: d.maxRegistrations === "" || d.maxRegistrations == null ? null : Number(d.maxRegistrations),
  };
}

export const requestedSlug = (d: EventInput) => (d.slug ? slugify(d.slug) : "");

export const DEFAULT_FORM_FIELDS = [
  { key: "full_name", label: "Full name", type: "TEXT" as const, required: true, locked: true, sortOrder: 0 },
  { key: "email", label: "Email address", type: "EMAIL" as const, required: true, locked: true, sortOrder: 1 },
  { key: "phone", label: "Phone number", type: "PHONE" as const, required: true, locked: false, sortOrder: 2 },
];
void FIELD_PRESETS;

/** Problems that prevent publishing. Empty array = ready. */
export async function publishProblems(eventId: string) {
  const ev = await db.event.findUniqueOrThrow({
    where: { id: eventId }, include: { ticketCategories: true, formFields: true },
  });
  const p: string[] = [];
  if (!ev.description && !ev.shortDescription) p.push("Add a description to the event");
  if (ev.mode !== "ONLINE" && !ev.venue) p.push("Add a venue for offline / hybrid events");
  if (ev.mode !== "OFFLINE" && !ev.meetingUrl) p.push("Add the online meeting URL");
  if (ev.endAt < new Date()) p.push("The event has already ended — update its dates");
  if (ev.ticketCategories.length === 0) p.push("Create at least one ticket category");
  const f = toFieldDefs(ev.formFields);
  if (!f.some((x) => x.key === "full_name") || !f.some((x) => x.key === "email")) p.push("Registration form needs name and email fields");
  return p;
}
