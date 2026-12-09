"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, Alert } from "@/components/ui";
import { api } from "@/lib/client-api";
import { passwordSchema } from "@/lib/validators";

const schema = z.object({ password: passwordSchema, confirm: z.string() }).refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });
type V = z.infer<typeof schema>;

export function ResetForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });
  if (!token) return <Alert>This reset link is missing its token. Request a new one.</Alert>;
  if (done) return <div className="space-y-3"><Alert tone="green">Password updated.</Alert><Link className="font-medium text-indigo-600" href="/login">Sign in →</Link></div>;
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(""); try { await api("/api/auth/reset-password", { body: { token, password: v.password } }); setDone(true); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); } })} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <Field label="New password" error={errors.password?.message}><Input type="password" autoComplete="new-password" {...register("password")} /></Field>
      <Field label="Confirm password" error={errors.confirm?.message}><Input type="password" autoComplete="new-password" {...register("confirm")} /></Field>
      <Button type="submit" className="w-full" loading={isSubmitting}>Update password</Button>
    </form>
  );
}
