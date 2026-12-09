import { route } from "@/lib/api";
import { db } from "@/lib/db";
export const GET = route(async () => ({ categories: await db.eventCategory.findMany({ orderBy: { name: "asc" } }) }));
