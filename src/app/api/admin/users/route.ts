import { route, pagination } from "@/lib/api";
import { requirePlatformAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export const GET = route(async (req) => {
  await requirePlatformAdmin();
  const { page, pageSize, skip, take } = pagination(new URL(req.url));
  const [total, users] = await Promise.all([db.user.count(),
    db.user.findMany({ skip, take, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, organization: { select: { name: true } } } })]);
  return { users, total, page, pageSize };
});
