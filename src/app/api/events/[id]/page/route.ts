import { route, parseBody } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { pageConfigSchema } from "@/lib/page-config";
import { db } from "@/lib/db";
import { getOwnedEvent } from "@/lib/events";

export const PUT = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const page = await parseBody(req, pageConfigSchema);
  await db.event.update({ where: { id: ev.id }, data: { page } });
  return { ok: true };
});
