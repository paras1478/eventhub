import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { db } from "./db";
import { forbidden, unauthorized } from "./api";

const COOKIE = "eh_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET must be set (32+ chars)");
  return new TextEncoder().encode(s);
}

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);

export async function createSession(userId: string) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Loads the current user fresh from the DB on every request, so suspensions apply immediately. */
export async function getCurrentUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const user = await db.user.findUnique({
      where: { id: String(payload.uid) },
      include: { organization: true },
    });
    if (!user || !user.isActive) return null;
    if (user.role === "ORG_ADMIN" && user.organization?.status !== "ACTIVE") return null;
    return user;
  } catch {
    return null;
  }
}
export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** For API routes: throws 401/403. Returns a user that is guaranteed to have an organization. */
export async function requireOrgUser() {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  if (user.role !== "ORG_ADMIN" || !user.organizationId || !user.organization) throw forbidden();
  return { ...user, organizationId: user.organizationId, organization: user.organization };
}

export async function requirePlatformAdmin() {
  const user = await getCurrentUser();
  if (!user) throw unauthorized();
  if (user.role !== "PLATFORM_ADMIN") throw forbidden();
  return user;
}

/** For server components/layouts: redirects instead of throwing. */
export async function requireOrgPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ORG_ADMIN" || !user.organizationId || !user.organization) redirect("/admin");
  return { ...user, organizationId: user.organizationId, organization: user.organization };
}

export async function requireAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "PLATFORM_ADMIN") redirect("/dashboard");
  return user;
}

export async function logActivity(
  userId: string | null,
  action: string,
  entityType?: string,
  entityId?: string,
  metadata?: object,
) {
  await db.activityLog
    .create({ data: { userId, action, entityType, entityId, metadata } })
    .catch((e) => console.error("activity log failed", e));
}
