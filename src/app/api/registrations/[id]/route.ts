import { route, notFound } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const GET = route(async (_, { params }) => {
  const u = await requireOrgUser();
  const registration = await db.registration.findFirst({
    where: { id: (await params).id, event: { organizationId: u.organizationId } },
    include: {
      event: { select: { id: true, title: true, slug: true, formFields: { orderBy: { sortOrder: "asc" } } } },
      ticketCategory: { select: { id: true, name: true } },
    },
  });
  if (!registration) throw notFound("Registration not found");
  return { registration };
});
