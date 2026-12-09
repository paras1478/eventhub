import { Resend } from "resend";

type Mail = { to: string; subject: string; html: string; text: string };

let client: Resend | null = null;
function getClient() {
  if (!process.env.RESEND_API_KEY) return null;
  client ??= new Resend(process.env.RESEND_API_KEY);
  return client;
}

/**
 * Sends via Resend. Never throws: an email failure must not fail a registration.
 * With no RESEND_API_KEY (local dev) the email is printed to the server console instead.
 */
export async function sendMail(mail: Mail) {
  const resend = getClient();
  if (!resend) {
    console.log(`\n[email:dev - no RESEND_API_KEY] To: ${mail.to}\nSubject: ${mail.subject}\n${mail.text}\n`);
    return false;
  }
  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || "EventHub <onboarding@resend.dev>",
      ...mail,
    });
    if (error) {
      console.error("[email] Resend error", error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("[email] send failed", e);
    return false;
  }
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
