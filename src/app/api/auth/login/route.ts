import { route, parseBody, ApiError, limit } from "@/lib/api";
import { loginSchema } from "@/lib/validators";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession, verifyPassword, logActivity } from "@/lib/auth";

// Real hash computed once so unknown emails take the same time as wrong passwords (no enumeration by timing).
const DUMMY = bcrypt.hashSync("dummy-password-for-timing", 12);

export const POST = route(async (req) => {
  limit(req, "login", 10, 15 * 60_000);
  const { email, password } = await parseBody(req, loginSchema);
  const user = await db.user.findUnique({ where: { email }, include: { organization: true } });
  const ok = await verifyPassword(password, user?.passwordHash ?? DUMMY);
  if (!user || !ok) throw new ApiError(401, "Invalid email or password");
  if (!user.isActive) throw new ApiError(403, "This account has been deactivated");
  if (user.role === "ORG_ADMIN" && user.organization?.status !== "ACTIVE")
    throw new ApiError(403, "Your organization has been suspended. Contact the platform administrator.");
  await createSession(user.id);
  await logActivity(user.id, "auth.login");
  return { ok: true, redirect: user.role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard" };
});
