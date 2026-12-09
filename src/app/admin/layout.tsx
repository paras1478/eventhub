import { getCurrentUser } from "@/lib/auth";
import { DashboardShell, type NavItem } from "@/components/dashboard/shell";

const nav: NavItem[] = [
  { href: "/admin", label: "Overview", icon: "dashboard", exact: true },
  { href: "/admin/organizations", label: "Organizations", icon: "orgs" },
  { href: "/admin/events", label: "Events", icon: "events" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/activity", label: "Activity", icon: "activity" },
];
// /admin/login lives under this layout too, so the guard is per-page (requireAdminPage) and the shell only renders for admins.
export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (user?.role !== "PLATFORM_ADMIN") return <>{children}</>;
  return <DashboardShell nav={nav} title="Platform admin" user={{ name: user.name, sub: user.email }}>{children}</DashboardShell>;
}
