import { requireOrgPage } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/shell";
import { OrgSettingsForm } from "@/components/dashboard/org-settings-form";
export const metadata = { title: "Organization" };
export default async function Page() {
  const u = await requireOrgPage();
  const o = u.organization;
  return (<><PageHeader title="Organization profile" description="Shown on your public event pages." />
    <OrgSettingsForm initial={{ name: o.name, phone: o.phone, description: o.description ?? "", website: o.website ?? "", logoUrl: o.logoUrl ?? "" }} email={o.email} /></>);
}
