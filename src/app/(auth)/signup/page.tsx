import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Create organization account" };
export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell wide hideTheme topAction={<Link href="/login" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Sign in</Link>} title="Register your organization" subtitle="Create an account to publish events and collect registrations — free."
      footer={<>Already registered? <Link className="font-medium text-indigo-600" href="/login">Sign in</Link></>}>
      <SignupForm />
      <p className="mt-5 text-center text-sm text-slate-600">Already have an account? <Link className="font-semibold text-indigo-600 hover:underline" href="/login">Sign in</Link></p>
    </AuthShell>
  );
}
