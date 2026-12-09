import { db } from "./db";

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Returns a slug that is not yet used by another event (appends -2, -3, ...). */
export async function uniqueEventSlug(base: string, ignoreEventId?: string) {
  const root = slugify(base) || "event";
  let candidate = root;
  for (let i = 2; i < 500; i++) {
    const hit = await db.event.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!hit || hit.id === ignoreEventId) return candidate;
    candidate = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}
