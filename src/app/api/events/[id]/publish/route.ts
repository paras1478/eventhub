import { z } from "zod";
import { route, parseBody, badRequest } from "@/lib/api";
import { requireOrgUser, logActivity } from "@/lib/auth";
import { db } from "@/lib/db";
import { getOwnedEvent, publishProblems } from "@/lib/events";

const schema = z.object({ action: z.enum(["publish", "unpublish", "close_registration", "open_registration", "cancel"]) });

export const POST = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const { action } = await parseBody(req, schema);

  if (ev.status === "TAKEN_DOWN") throw badRequest("This event was taken down by the platform administrator");
  let data: Record<string, unknown>;
  switch (action) {
    case "publish": {
      if (ev.status === "CANCELLED") throw badRequest("Cancelled events can't be published");
      const problems = await publishProblems(ev.id);
      if (problems.length) throw badRequest("Complete these steps before publishing", { problems });
      data = { status: "PUBLISHED" };
      break;
    }
    case "unpublish": data = { status: "DRAFT" }; break;
    case "cancel": data = { status: "CANCELLED" }; break;
    case "close_registration": data = { registrationClosed: true }; break;
    case "open_registration": data = { registrationClosed: false }; break;
  }
  const event = await db.event.update({ where: { id: ev.id }, data });
  await logActivity(u.id, `event.${action}`, "Event", ev.id);
  return { event };
});
