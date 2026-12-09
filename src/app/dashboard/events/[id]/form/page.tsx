import { requireOrgPage } from "@/lib/auth";
import { getOwnedEvent } from "@/lib/events";
import { toFieldDefs } from "@/lib/registration";
import { FormBuilder } from "@/components/events/form-builder";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireOrgPage();
  const e = await getOwnedEvent((await params).id, u.organizationId);
  return <FormBuilder eventId={e.id} initial={toFieldDefs(e.formFields)} />;
}
