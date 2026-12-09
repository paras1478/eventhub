import { Prisma } from "@prisma/client";
import { randomBytes } from "crypto";
import { db } from "./db";
import { badRequest, conflict, notFound, ApiError } from "./api";
import { computeAvailability } from "./availability";
import { validateAnswers, type FieldDef, type FieldTypeName } from "./forms";
import { esc, sendMail } from "./email";
import { formatDateTime } from "./utils";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no look-alike chars
export function newRegistrationCode() {
  const b = randomBytes(8);
  return "REG-" + Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("");
}

export const toFieldDefs = (rows: { key: string; label: string; type: string; required: boolean; placeholder: string | null; helpText?: string | null; defaultValue?: string | null; options: unknown; validation: unknown; locked: boolean }[]): FieldDef[] =>
  rows.map((f) => ({
    key: f.key, label: f.label, type: f.type as FieldTypeName, required: f.required,
    placeholder: f.placeholder, options: (f.options as string[] | null) ?? null,
    validation: (f.validation as FieldDef["validation"]) ?? null, locked: f.locked,
    helpText: f.helpText ?? null, defaultValue: f.defaultValue ?? null,
  }));

export async function getConfirmedCounts(eventId: string) {
  const rows = await db.registration.groupBy({
    by: ["ticketCategoryId"], where: { eventId, status: "CONFIRMED" }, _count: { _all: true },
  });
  return Object.fromEntries(rows.map((r) => [r.ticketCategoryId, r._count._all]));
}

/**
 * Registers a visitor. Overbooking is prevented by locking the event row (SELECT ... FOR UPDATE)
 * inside a transaction, so concurrent registrations for the same event are serialised.
 */
export async function registerForEvent(eventId: string, input: { ticketCategoryId: string; answers: Record<string, unknown> }) {
  const result = await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Event" WHERE id = ${eventId} FOR UPDATE`;
    const event = await tx.event.findUnique({
      where: { id: eventId },
      include: { ticketCategories: true, formFields: { orderBy: { sortOrder: "asc" } } },
    });
    if (!event || event.status !== "PUBLISHED") throw notFound("Event not found");

    const grouped = await tx.registration.groupBy({
      by: ["ticketCategoryId"], where: { eventId, status: "CONFIRMED" }, _count: { _all: true },
    });
    const counts = Object.fromEntries(grouped.map((g) => [g.ticketCategoryId, g._count._all]));
    const avail = computeAvailability({ ...event, tickets: event.ticketCategories, counts });
    if (!avail.open) throw new ApiError(409, avail.reason ?? "Registration is closed");

    const ticket = avail.tickets.find((t) => t.id === input.ticketCategoryId);
    if (!ticket) throw badRequest("Choose a valid ticket category", { ticketCategoryId: "Choose a ticket category" });
    if (ticket.soldOut) throw conflict(`"${ticket.name}" is sold out. Please choose another category.`);

    const { values, errors, ok } = validateAnswers(toFieldDefs(event.formFields), input.answers);
    if (!ok) throw badRequest("Please fix the highlighted fields", errors);

    const name = String(values.full_name ?? "").trim();
    const email = String(values.email ?? "").trim().toLowerCase();
    const phone = values.phone ? String(values.phone) : null;

    const existing = await tx.registration.findUnique({ where: { eventId_email: { eventId, email } } });
    if (existing && existing.status === "CONFIRMED")
      throw new ApiError(409, "This email is already registered for the event.", { email: "Already registered" });

    const data = { ticketCategoryId: ticket.id, name, email, phone, answers: values as Prisma.InputJsonObject, status: "CONFIRMED" as const,
      // Frozen copy of the form as the visitor saw it, so later edits to the form never rewrite history.
      formSchemaSnapshot: toFieldDefs(event.formFields).map((f) => ({ key: f.key, label: f.label, type: f.type, required: f.required, options: f.options ?? null })) as Prisma.InputJsonValue };
    const reg = existing
      ? await tx.registration.update({ where: { id: existing.id }, data }) // re-registration after a cancellation
      : await tx.registration.create({ data: { ...data, eventId, code: newRegistrationCode() } });
    return { reg, event, ticketName: ticket.name };
  }, { timeout: 15000 });

  // Fire-and-forget would risk being killed on serverless; await but never throws.
  await sendConfirmationEmail(result.reg, result.event, result.ticketName);
  return result.reg;
}

async function sendConfirmationEmail(
  reg: { code: string; name: string; email: string },
  event: { title: string; slug: string; startAt: Date; timezone: string; venue: string | null; city: string | null; mode: string; meetingUrl: string | null },
  ticketName: string,
) {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const link = `${base}/event/${event.slug}/registered/${reg.code}`;
  const where = event.mode === "ONLINE" ? "Online" : [event.venue, event.city].filter(Boolean).join(", ") || "TBA";
  const when = formatDateTime(event.startAt, event.timezone);
  await sendMail({
    to: reg.email,
    subject: `You're registered: ${event.title}`,
    text: `Hi ${reg.name},\n\nYou're registered for ${event.title}.\nRegistration ID: ${reg.code}\nTicket: ${ticketName}\nWhen: ${when}\nWhere: ${where}\n\nView your confirmation: ${link}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#171321">
      <h2 style="color:#7c3aed">You're registered! 🎉</h2>
      <p>Hi ${esc(reg.name)}, your spot for <b>${esc(event.title)}</b> is confirmed.</p>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <tr><td style="padding:6px 0;color:#64748b">Registration ID</td><td><b>${reg.code}</b></td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Ticket</td><td>${esc(ticketName)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">When</td><td>${esc(when)}</td></tr>
        <tr><td style="padding:6px 0;color:#64748b">Where</td><td>${esc(where)}</td></tr></table>
      <p><a href="${link}" style="background:#7c3aed;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;display:inline-block">View confirmation</a></p></div>`,
  });
}
