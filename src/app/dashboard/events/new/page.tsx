import { requireOrgPage } from "@/lib/auth";
import { PageHeader } from "@/components/dashboard/shell";
import { EventForm } from "@/components/events/event-form";
export const metadata = { title: "New event" };
export default async function Page() {
  const u = await requireOrgPage();
  return (<><PageHeader title="Create event" description="Step 1 of 5 — basic details. You'll build the landing page, form and tickets next." />
    <EventForm initial={{ organizerName: u.organization.name, contactEmail: u.email, contactPhone: u.organization.phone }} /></>);
}
