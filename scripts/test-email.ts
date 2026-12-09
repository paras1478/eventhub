// Usage: npm run email:test -- you@example.com
// Sends one real email through Resend using RESEND_API_KEY / EMAIL_FROM from .env.
import "dotenv/config";
import { Resend } from "resend";

const to = process.argv[2];
if (!to) { console.error("Usage: npm run email:test -- you@example.com"); process.exit(1); }
if (!process.env.RESEND_API_KEY) { console.error("RESEND_API_KEY is empty. Create a key at https://resend.com/api-keys and put it in .env"); process.exit(1); }

async function main() {
  const from = process.env.EMAIL_FROM || "EventHub <onboarding@resend.dev>";
  const { data, error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from, to, subject: "EventHub: Resend is connected", text: "If you can read this, confirmation emails will be delivered.",
  });
  if (error) { console.error("Resend rejected the email:", error); process.exit(1); }
  console.log(`Sent via Resend (id ${data?.id}) from "${from}" to ${to}`);
}
main();
