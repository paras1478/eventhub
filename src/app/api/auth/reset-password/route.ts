import { createHash } from "crypto";
import { route, parseBody, badRequest, limit } from "@/lib/api";
import { resetSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export const POST = route(async (req) => {
  limit(req, "reset", 10, 15 * 60_000);
  const { token, password } = await parseBody(req, resetSchema);
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const rec = await db.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) throw badRequest("This reset link is invalid or has expired");
  const passwordHash = await hashPassword(password);
  await db.$transaction([
    db.user.update({ where: { id: rec.userId }, data: { passwordHash } }),
    db.passwordResetToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
  ]);
  return { ok: true };
});
