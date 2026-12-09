import { Prisma } from "@prisma/client";
import { route, parseBody, pagination } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { eventSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { uniqueEventSlug } from "@/lib/slug";
import { DEFAULT_FORM_FIELDS, eventDataFromInput, requestedSlug } from "@/lib/events";
import { defaultPageConfig } from "@/lib/page-config";

// Lists ONLY the caller's own events.
export const GET = route(async (req) => {
  const u = await requireOrgUser();
  const url = new URL(req.url);
  const { page, pageSize, skip, take } = pagination(url);
  const q = url.searchParams.get("q")?.trim();
  const status = url.searchParams.get("status");
  const where: Prisma.EventWhereInput = {
    organizationId: u.organizationId,
    ...(q && { title: { contains: q, mode: "insensitive" } }),
    ...(status && ["DRAFT", "PUBLISHED", "CANCELLED", "TAKEN_DOWN"].includes(status) && { status: status as "DRAFT" }),
  };
  const [total, events] = await Promise.all([
    db.event.count({ where }),
    db.event.findMany({
      where, skip, take, orderBy: { startAt: "desc" },
      include: { _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
    }),
  ]);
  return { events, total, page, pageSize };
});

export const POST = route(async (req) => {
  const u = await requireOrgUser();
  const d = await parseBody(req, eventSchema);
  const slug = await uniqueEventSlug(requestedSlug(d) || d.title);
  if (requestedSlug(d) && slug !== requestedSlug(d)) {
    return Response.json({ error: "That URL is already taken", details: { slug: "That URL is already taken" } }, { status: 409 });
  }
  const event = await db.event.create({
    data: {
      ...eventDataFromInput(d), slug, organizationId: u.organizationId, status: "DRAFT",
      page: defaultPageConfig(),
      formFields: { create: DEFAULT_FORM_FIELDS },
    },
  });
  await logActivity(u.id, "event.created", "Event", event.id);
  return Response.json({ event }, { status: 201 });
});
