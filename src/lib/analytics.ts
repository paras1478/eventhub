import { db } from "./db";

/** All numbers come from the database, scoped to one organization. */
export async function orgOverview(organizationId: string) {
  const now = new Date();
  const [totalEvents, activeEvents, totalRegistrations, upcoming, past, recent, perEvent, trendRows] = await Promise.all([
    db.event.count({ where: { organizationId } }),
    db.event.count({ where: { organizationId, status: "PUBLISHED", endAt: { gte: now } } }),
    db.registration.count({ where: { event: { organizationId }, status: "CONFIRMED" } }),
    db.event.findMany({
      where: { organizationId, status: { in: ["PUBLISHED", "DRAFT"] }, endAt: { gte: now } },
      orderBy: { startAt: "asc" }, take: 5,
      include: { _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
    }),
    db.event.findMany({
      where: { organizationId, endAt: { lt: now } }, orderBy: { startAt: "desc" }, take: 5,
      include: { _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
    }),
    db.registration.findMany({
      where: { event: { organizationId } }, orderBy: { createdAt: "desc" }, take: 8,
      include: { event: { select: { title: true, id: true } }, ticketCategory: { select: { name: true } } },
    }),
    db.event.findMany({
      where: { organizationId }, select: { id: true, title: true, status: true, maxRegistrations: true,
        ticketCategories: { select: { quantity: true } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
      orderBy: { startAt: "desc" }, take: 10,
    }),
    db.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', r."createdAt") AS day, COUNT(*) AS count
      FROM "Registration" r JOIN "Event" e ON e.id = r."eventId"
      WHERE e."organizationId" = ${organizationId} AND r.status = 'CONFIRMED' AND r."createdAt" > now() - interval '30 days'
      GROUP BY 1 ORDER BY 1`,
  ]);

  const trendMap = new Map(trendRows.map((r) => [r.day.toISOString().slice(0, 10), Number(r.count)]));
  const trend = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() - (29 - i) * 86_400_000).toISOString().slice(0, 10);
    return { date: d, registrations: trendMap.get(d) ?? 0 };
  });
  const performance = perEvent.map((e) => {
    const cap = Math.min(e.maxRegistrations ?? Infinity, e.ticketCategories.reduce((a, t) => a + t.quantity, 0));
    const regs = e._count.registrations;
    return { id: e.id, title: e.title, status: e.status, registrations: regs, capacity: Number.isFinite(cap) ? cap : null,
      utilization: Number.isFinite(cap) && cap > 0 ? Math.round((regs / cap) * 100) : null };
  });
  return { totalEvents, activeEvents, totalRegistrations, upcoming, past, recent, trend, performance };
}
