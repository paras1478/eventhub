import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotForm } from "@/components/auth/forgot-form";
export const metadata = { title: "Forgot password" };
export default function Page() {
  return <AuthShell title="Forgot password" subtitle="We'll email you a link to reset it." footer={<Link className="text-indigo-600" href="/login">← Back to sign in</Link>}><ForgotForm /></AuthShell>;
}
