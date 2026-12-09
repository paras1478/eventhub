import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Admin sign in" };
export default async function AdminLogin() {
  const u = await getCurrentUser();
  if (u?.role === "PLATFORM_ADMIN") redirect("/admin");
  return <AuthShell title="Platform admin" subtitle="Restricted area. Sign in with an administrator account."><LoginForm admin /></AuthShell>;
}
