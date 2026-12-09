import { route, parseBody } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { orgUpdateSchema } from "@/lib/validators";
import { db } from "@/lib/db";

export const GET = route(async () => {
  const u = await requireOrgUser();
  return { organization: u.organization, user: { id: u.id, name: u.name, email: u.email } };
});

export const PATCH = route(async (req) => {
  const u = await requireOrgUser();
  const d = await parseBody(req, orgUpdateSchema);
  const organization = await db.organization.update({
    where: { id: u.organizationId }, // always the caller's own org; never taken from the request
    data: { name: d.name, phone: d.phone, description: d.description || null, website: d.website || null, logoUrl: d.logoUrl || null },
  });
  await logActivity(u.id, "org.updated", "Organization", u.organizationId);
  return { organization };
});
