import { Plus } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/shell";
import { EventsList } from "@/components/dashboard/events-list";
export const metadata = { title: "Events" };
export default function Page() {
  return (<>
    <PageHeader title="Events" description="Create, build and manage your events."
      action={<Link href="/dashboard/events/new" className="inline-flex h-10 items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"><Plus className="h-4 w-4" />Create event</Link>} />
    <EventsList />
  </>);
}
