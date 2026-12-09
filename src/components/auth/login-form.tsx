"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Field, Input, Alert } from "@/components/ui";
import { api, ApiClientError } from "@/lib/client-api";

const schema = z.object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(1, "Enter your password") });
type V = z.infer<typeof schema>;

export function LoginForm({ admin }: { admin?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(schema) });

  async function onSubmit(v: V) {
    setError("");
    try {
      const r = await api<{ redirect: string }>("/api/auth/login", { body: v });
      if (admin && r.redirect !== "/admin") { await api("/api/auth/logout", { method: "POST", body: {} }); throw new ApiClientError("This login is for platform administrators only", 403); }
      router.push(r.redirect); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Login failed"); }
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <Field label="Email" error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
      <Field label="Password" error={errors.password?.message}><Input type="password" autoComplete="current-password" {...register("password")} /></Field>
      <Button type="submit" className="w-full" loading={isSubmitting}>Sign in</Button>
    </form>
  );
}
