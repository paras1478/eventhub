import { route, parseBody, limit } from "@/lib/api";
import { registrationSubmitSchema } from "@/lib/validators";
import { registerForEvent } from "@/lib/registration";

// Public endpoint (visitors). Rate-limited per IP.
export const POST = route(async (req, { params }) => {
  limit(req, "registration", 20, 10 * 60_000);
  const body = await parseBody(req, registrationSubmitSchema);
  const reg = await registerForEvent((await params).id, body);
  return Response.json({ registration: { code: reg.code, name: reg.name, email: reg.email } }, { status: 201 });
});
