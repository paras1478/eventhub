import { z } from "zod";
import { route, parseBody, notFound } from "@/lib/api";
import { requirePlatformAdmin, logActivity } from "@/lib/auth";
import { db } from "@/lib/db";

// Moderation: take an event down (TAKEN_DOWN) or restore it to DRAFT so the organizer can republish.
export const PATCH = route(async (req, { params }) => {
  const admin = await requirePlatformAdmin();
  const { action } = await parseBody(req, z.object({ action: z.enum(["take_down", "restore"]) }));
  const id = (await params).id;
  if (!(await db.event.findUnique({ where: { id } }))) throw notFound("Event not found");
  const event = await db.event.update({ where: { id }, data: { status: action === "take_down" ? "TAKEN_DOWN" : "DRAFT" } });
  await logActivity(admin.id, `admin.event.${action}`, "Event", id);
  return { event };
});
