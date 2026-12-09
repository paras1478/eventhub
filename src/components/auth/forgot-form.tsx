"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button, Field, Input, Alert } from "@/components/ui";
import { api } from "@/lib/client-api";

export function ForgotForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>();
  if (done) return <Alert tone="green">If an account exists for that email, a reset link has been sent. Check your inbox.</Alert>;
  return (
    <form onSubmit={handleSubmit(async (v) => { setError(""); try { await api("/api/auth/forgot-password", { body: v }); setDone(true); } catch (e) { setError(e instanceof Error ? e.message : "Failed"); } })} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <Field label="Email" error={errors.email?.message}>
        <Input type="email" {...register("email", { required: "Enter your email", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" } })} />
      </Field>
      <Button type="submit" className="w-full" loading={isSubmitting}>Send reset link</Button>
    </form>
  );
}
