import { requireOrgPage } from "@/lib/auth";
import { DashboardShell, type NavItem } from "@/components/dashboard/shell";

const nav: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: "dashboard", exact: true },
  { href: "/dashboard/events", label: "Events", icon: "events" },
  { href: "/dashboard/participants", label: "Participants", icon: "users" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "analytics" },
  { href: "/dashboard/settings", label: "Organization", icon: "settings" },
];

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireOrgPage(); // server-side guard for every dashboard route
  return <DashboardShell nav={nav} title="Organizer" notify createHref="/dashboard/events/new" settingsHref="/dashboard/settings" user={{ name: user.organization.name, sub: user.email }}>{children}</DashboardShell>;
}
