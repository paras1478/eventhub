import { route } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { db } from "@/lib/db";
import { getOwnedEvent } from "@/lib/events";
import { registrationWhere } from "@/lib/registration-query";

// Prevent spreadsheet formula injection (=, +, -, @ at the start of a cell).
function cell(v: unknown) {
  let s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export const GET = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const where = registrationWhere(u.organizationId, new URL(req.url).searchParams, ev.id);
  const regs = await db.registration.findMany({
    where, orderBy: { createdAt: "asc" }, include: { ticketCategory: { select: { name: true } } },
  });
  // current fields first, then any fields that only exist in older registrations' schema snapshots
  const fields: { key: string; label: string }[] = ev.formFields.map((f) => ({ key: f.key, label: f.label }));
  for (const r of regs) for (const f of (r.formSchemaSnapshot as { key: string; label: string }[] | null) ?? [])
    if (!fields.some((x) => x.key === f.key)) fields.push({ key: f.key, label: f.label });
  const head = ["Registration ID", "Status", "Ticket category", "Registered at", ...fields.map((f) => f.label)];
  const rows = regs.map((r) => {
    const a = r.answers as Record<string, unknown>;
    return [r.code, r.status, r.ticketCategory.name, r.createdAt.toISOString(), ...fields.map((f) => a[f.key] ?? "")];
  });
  const csv = "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  await logActivity(u.id, "registrations.exported", "Event", ev.id, { count: regs.length });
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ev.slug}-participants.csv"`,
    },
  });
});
