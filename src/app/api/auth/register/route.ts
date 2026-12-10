import { route, parseBody, conflict, limit } from "@/lib/api";
import { orgRegisterSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { createSession, hashPassword, logActivity } from "@/lib/auth";
import { mirrorSignup } from "@/lib/mongo";

export const POST = route(async (req) => {
  limit(req, "register", 10, 60 * 60_000);
  const d = await parseBody(req, orgRegisterSchema);
  if (await db.user.findUnique({ where: { email: d.email } }) || await db.organization.findUnique({ where: { email: d.email } }))
    throw conflict("An account with this email already exists");

  const passwordHash = await hashPassword(d.password);
  const user = await db.user.create({
    data: {
      email: d.email, passwordHash, name: d.contactPerson, role: "ORG_ADMIN",
      organization: { create: {
        name: d.organizationName, email: d.email, phone: d.phone,
        description: d.description || null, website: d.website || null, logoUrl: d.logoUrl || null,
      } },
    },
  });
  // Best-effort copy to MongoDB (never blocks or fails the signup).
  await mirrorSignup({ userId: user.id, organizationId: user.organizationId, name: d.contactPerson, email: d.email, organization: d.organizationName, passwordHash });
  await createSession(user.id);
  await logActivity(user.id, "org.registered", "Organization", user.organizationId ?? undefined);
  return { ok: true, redirect: "/dashboard" };
});
