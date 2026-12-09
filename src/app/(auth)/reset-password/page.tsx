import { AuthShell } from "@/components/auth/auth-shell";
import { ResetForm } from "@/components/auth/reset-form";
export const metadata = { title: "Reset password" };
export default async function Page({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  return <AuthShell title="Choose a new password"><ResetForm token={(await searchParams).token ?? ""} /></AuthShell>;
}
