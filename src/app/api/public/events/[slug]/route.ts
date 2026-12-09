import { route, notFound } from "@/lib/api";
import { getPublicEvent } from "@/lib/public-event";

export const GET = route(async (_, { params }) => {
  const data = await getPublicEvent((await params).slug);
  if (!data) throw notFound("Event not found");
  return data;
});
