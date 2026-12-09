import { createHash, randomBytes } from "crypto";
import { route, parseBody, limit } from "@/lib/api";
import { forgotSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/email";

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export const POST = route(async (req) => {
  limit(req, "forgot", 5, 15 * 60_000);
  const { email } = await parseBody(req, forgotSchema);
  const user = await db.user.findUnique({ where: { email } });
  if (user && user.isActive) {
    const token = randomBytes(32).toString("hex");
    await db.passwordResetToken.create({
      data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60 * 60_000) },
    });
    const link = `${process.env.APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    await sendMail({
      to: email, subject: "Reset your EventHub password",
      text: `Use this link to reset your password (valid for 1 hour): ${link}`,
      html: `<p>Use this link to reset your password (valid for 1 hour):</p><p><a href="${link}">${link}</a></p>`,
    });
  }
  // Same response either way: never reveal whether an email exists.
  return { ok: true, message: "If an account exists for that email, a reset link has been sent." };
});
