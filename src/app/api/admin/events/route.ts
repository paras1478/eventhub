import { route, pagination } from "@/lib/api";
import { requirePlatformAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const GET = route(async (req) => {
  await requirePlatformAdmin();
  const url = new URL(req.url); const { page, pageSize, skip, take } = pagination(url);
  const q = url.searchParams.get("q")?.trim();
  const where = q ? { title: { contains: q, mode: "insensitive" as const } } : {};
  const [total, events] = await Promise.all([db.event.count({ where }),
    db.event.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, include: { organization: { select: { name: true } }, _count: { select: { registrations: true } } } })]);
  return { events, total, page, pageSize };
});
