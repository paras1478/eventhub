import { z } from "zod";
import { route, parseBody, notFound } from "@/lib/api";
import { requirePlatformAdmin, logActivity } from "@/lib/auth";
import { db } from "@/lib/db";

export const PATCH = route(async (req, { params }) => {
  const admin = await requirePlatformAdmin();
  const { status } = await parseBody(req, z.object({ status: z.enum(["ACTIVE", "SUSPENDED"]) }));
  const id = (await params).id;
  if (!(await db.organization.findUnique({ where: { id } }))) throw notFound("Organization not found");
  const organization = await db.organization.update({ where: { id }, data: { status } });
  await logActivity(admin.id, `admin.org.${status.toLowerCase()}`, "Organization", id);
  return { organization };
});
