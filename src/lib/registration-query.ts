import type { Prisma } from "@prisma/client";

/** Builds a registration filter that is ALWAYS scoped to the caller's organization. */
export function registrationWhere(organizationId: string, p: URLSearchParams, forcedEventId?: string): Prisma.RegistrationWhereInput {
  const q = p.get("q")?.trim();
  const eventId = forcedEventId ?? p.get("eventId") ?? undefined;
  const status = p.get("status");
  const ticket = p.get("ticketCategoryId");
  const ticketName = p.get("ticketName")?.trim();
  const from = p.get("from"), to = p.get("to");
  const created: Prisma.DateTimeFilter = {};
  if (from && !Number.isNaN(Date.parse(from))) created.gte = new Date(from);
  if (to && !Number.isNaN(Date.parse(to))) created.lt = new Date(new Date(to).getTime() + 86_400_000); // inclusive end day
  return {
    event: { organizationId },
    ...(eventId && { eventId }),
    ...(status && (status === "CONFIRMED" || status === "CANCELLED") && { status }),
    ...(ticket && { ticketCategoryId: ticket }),
    ...(ticketName && { ticketCategory: { name: { equals: ticketName, mode: "insensitive" } } }),
    ...(Object.keys(created).length && { createdAt: created }),
    ...(q && { OR: [
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q, mode: "insensitive" } },
      { code: { contains: q, mode: "insensitive" } },
    ] }),
  };
}
