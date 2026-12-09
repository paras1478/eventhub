import { route, parseBody, conflict } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { ticketsSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { getOwnedEvent } from "@/lib/events";

/** Replaces the ticket list: updates existing (by id), creates new, deletes removed (only if they have no registrations). */
export const PUT = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const { tickets } = await parseBody(req, ticketsSchema);

  const counts = await db.registration.groupBy({
    by: ["ticketCategoryId"], where: { eventId: ev.id, status: "CONFIRMED" }, _count: { _all: true },
  });
  const taken = Object.fromEntries(counts.map((c) => [c.ticketCategoryId, c._count._all]));
  const existing = new Map(ev.ticketCategories.map((t) => [t.id, t]));
  const keep = new Set(tickets.filter((t) => t.id && existing.has(t.id)).map((t) => t.id!));

  for (const t of ev.ticketCategories) {
    if (!keep.has(t.id)) {
      const any = await db.registration.count({ where: { ticketCategoryId: t.id } });
      if (any) throw conflict(`"${t.name}" has registrations and can't be removed`);
    }
  }
  for (const t of tickets) {
    if (t.id && existing.has(t.id) && t.quantity < (taken[t.id] ?? 0))
      throw conflict(`"${t.name}" already has ${taken[t.id]} registrations; quantity can't go below that`);
  }

  await db.$transaction(async (tx) => {
    await tx.ticketCategory.deleteMany({ where: { eventId: ev.id, id: { notIn: [...keep] } } });
    for (const [i, t] of tickets.entries()) {
      const data = { name: t.name, description: t.description || null, quantity: t.quantity, price: t.price ?? 0, sortOrder: i };
      if (t.id && existing.has(t.id)) await tx.ticketCategory.update({ where: { id: t.id }, data });
      else await tx.ticketCategory.create({ data: { ...data, eventId: ev.id } });
    }
  });
  const result = await db.ticketCategory.findMany({ where: { eventId: ev.id }, orderBy: { sortOrder: "asc" } });
  return { tickets: result };
});
