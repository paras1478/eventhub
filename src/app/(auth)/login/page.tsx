import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Sign in" };
export default async function LoginPage() {
  const u = await getCurrentUser();
  if (u) redirect(u.role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard");
  return (
    <AuthShell hideTheme title="Welcome back" subtitle="Sign in to manage your events."
      footer={<>New here? <Link className="font-medium text-indigo-600" href="/signup">Create an organization account</Link></>}>
      <LoginForm />
      <p className="mt-4 text-center text-sm"><Link className="text-slate-500 hover:text-indigo-600" href="/forgot-password">Forgot your password?</Link></p>
    </AuthShell>
  );
}
