import { route } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { orgOverview } from "@/lib/analytics";

export const GET = route(async () => orgOverview((await requireOrgUser()).organizationId));
