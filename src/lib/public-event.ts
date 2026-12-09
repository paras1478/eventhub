import { db } from "./db";
import { computeAvailability } from "./availability";
import { getConfirmedCounts } from "./registration";

/** Loads an event for its public page. Only PUBLISHED events are visible (preview handled separately by owner routes). */
export async function getPublicEvent(slug: string) {
  const event = await db.event.findFirst({
    where: { slug, status: "PUBLISHED", organization: { status: "ACTIVE" } },
    include: {
      organization: { select: { name: true, logoUrl: true, website: true } },
      category: true, ticketCategories: { orderBy: { sortOrder: "asc" } }, formFields: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!event) return null;
  const counts = await getConfirmedCounts(event.id);
  const availability = computeAvailability({ ...event, tickets: event.ticketCategories, counts });
  return { event, availability };
}
