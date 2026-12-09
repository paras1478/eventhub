import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { readPageConfig } from "@/lib/page-config";
import { PageBuilder } from "@/components/events/page-builder";

export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  return <PageBuilder eventId={e.id} initial={readPageConfig(e.page)} />;
}
