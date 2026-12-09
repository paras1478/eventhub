import { route, badRequest, limit } from "@/lib/api";
import { saveImage } from "@/lib/uploads";
import { getCurrentUser } from "@/lib/auth";

// Public during org sign-up (logo) but rate-limited; authenticated users get a higher limit.
export const POST = route(async (req) => {
  const user = await getCurrentUser();
  limit(req, user ? "upload-auth" : "upload-anon", user ? 60 : 5, 10 * 60_000);
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw badRequest("No file provided");
  return { url: await saveImage(file) };
});
