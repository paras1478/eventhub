import { route, pagination } from "@/lib/api";
import { requirePlatformAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const GET = route(async (req) => {
  await requirePlatformAdmin();
  const url = new URL(req.url); const { page, pageSize, skip, take } = pagination(url);
  const q = url.searchParams.get("q")?.trim();
  const where = q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }] } : {};
  const [total, organizations] = await Promise.all([db.organization.count({ where }),
    db.organization.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, include: { _count: { select: { events: true, users: true } } } })]);
  return { organizations, total, page, pageSize };
});
