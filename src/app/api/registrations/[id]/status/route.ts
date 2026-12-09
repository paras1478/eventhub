import { route, parseBody, notFound, conflict } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { registrationStatusSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { computeAvailability } from "@/lib/availability";

export const PATCH = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const { status } = await parseBody(req, registrationStatusSchema);
  const id = (await params).id;
  const reg = await db.registration.findFirst({ where: { id, event: { organizationId: u.organizationId } } });
  if (!reg) throw notFound("Registration not found");

  if (status === "CONFIRMED" && reg.status === "CANCELLED") {
    // Re-confirming consumes a seat again, so re-check capacity under the event lock.
    await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${reg.eventId} FOR UPDATE`;
      const ev = await tx.event.findUniqueOrThrow({ where: { id: reg.eventId }, include: { ticketCategories: true } });
      const g = await tx.registration.groupBy({ by: ["ticketCategoryId"], where: { eventId: ev.id, status: "CONFIRMED" }, _count: { _all: true } });
      const a = computeAvailability({ ...ev, status: "PUBLISHED", registrationClosed: false, tickets: ev.ticketCategories, counts: Object.fromEntries(g.map((x) => [x.ticketCategoryId, x._count._all])) });
      if (a.tickets.find((t) => t.id === reg.ticketCategoryId)?.soldOut) throw conflict("No seats left in this ticket category");
      await tx.registration.update({ where: { id }, data: { status } });
    });
  } else {
    await db.registration.update({ where: { id }, data: { status } });
  }
  await logActivity(u.id, `registration.${status.toLowerCase()}`, "Registration", id);
  return { ok: true, status };
});
