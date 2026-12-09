"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { Button, Field, Input, Textarea, Alert } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { api, applyServerErrors } from "@/lib/client-api";
import { orgRegisterSchema } from "@/lib/validators";

type V = z.input<typeof orgRegisterSchema>;

export function SignupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, control, handleSubmit, setError: setFieldError, formState: { errors, isSubmitting } } =
    useForm<V>({ resolver: zodResolver(orgRegisterSchema), defaultValues: { logoUrl: "" } });

  async function onSubmit(v: V) {
    setError("");
    try {
      const r = await api<{ redirect: string }>("/api/auth/register", { body: v });
      router.push(r.redirect); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Registration failed"); applyServerErrors(e, setFieldError as never); }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {error && <Alert>{error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Organization name" required error={errors.organizationName?.message}><Input {...register("organizationName")} /></Field>
        <Field label="Contact person" required error={errors.contactPerson?.message}><Input {...register("contactPerson")} /></Field>
        <Field label="Email address" required error={errors.email?.message}><Input type="email" autoComplete="email" {...register("email")} /></Field>
        <Field label="Phone number" required error={errors.phone?.message}><Input type="tel" placeholder="+91 98765 43210" {...register("phone")} /></Field>
        <Field label="Password" required error={errors.password?.message} hint="8+ characters with a letter and a number"><Input type="password" autoComplete="new-password" {...register("password")} /></Field>
        <Field label="Confirm password" required error={errors.confirmPassword?.message}><Input type="password" autoComplete="new-password" {...register("confirmPassword")} /></Field>
      </div>
      <Field label="Website" error={errors.website?.message}><Input placeholder="https://" {...register("website")} /></Field>
      <Field label="Description" error={errors.description?.message}><Textarea placeholder="What does your organization do?" {...register("description")} /></Field>
      <Field label="Logo" hint="JPG, PNG, WebP or GIF up to 3 MB">
        <Controller control={control} name="logoUrl" render={({ field }) => <ImageUpload shape="square" label="Logo" value={field.value} onChange={field.onChange} />} />
      </Field>
      <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>Create account</Button>
    </form>
  );
}
