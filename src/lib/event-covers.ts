// Default cover photos (free-to-use Unsplash images, stored locally in /public/event-covers).
// An event's own uploaded banner always wins; these only fill in when an organizer hasn't uploaded one.
const BY_CATEGORY: Record<string, string> = {
  technology: "technology", education: "education", business: "business", workshop: "workshop",
  conference: "conference", cultural: "cultural", sports: "sports", entertainment: "entertainment",
};
const GENERIC = ["conference", "entertainment", "other", "cultural", "workshop", "business"];

export function coverFor(categoryName: string | null | undefined, id: string) {
  const key = categoryName?.trim().toLowerCase() ?? "";
  if (BY_CATEGORY[key]) return `/event-covers/${BY_CATEGORY[key]}.jpg`;
  // No / unknown category: pick a stable, varied generic photo from the event id.
  const n = [...id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `/event-covers/${GENERIC[n % GENERIC.length]}.jpg`;
}
