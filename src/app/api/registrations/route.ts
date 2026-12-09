import { route, pagination } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { registrationWhere } from "@/lib/registration-query";

export const GET = route(async (req) => {
  const u = await requireOrgUser();
  const url = new URL(req.url);
  const { page, pageSize, skip, take } = pagination(url);
  const where = registrationWhere(u.organizationId, url.searchParams);
  const [total, registrations] = await Promise.all([
    db.registration.count({ where }),
    db.registration.findMany({
      where, skip, take, orderBy: { createdAt: "desc" },
      include: { event: { select: { id: true, title: true, slug: true } }, ticketCategory: { select: { id: true, name: true } } },
    }),
  ]);
  return { registrations, total, page, pageSize };
});
