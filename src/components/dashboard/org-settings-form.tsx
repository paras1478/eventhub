"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Button, Card, Field, Input, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { api, applyServerErrors } from "@/lib/client-api";
import { orgUpdateSchema } from "@/lib/validators";

type V = z.input<typeof orgUpdateSchema>;
export function OrgSettingsForm({ initial, email }: { initial: V; email: string }) {
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting, isDirty } } = useForm<V>({ resolver: zodResolver(orgUpdateSchema), defaultValues: initial });
  return (
    <Card className="max-w-2xl p-6">
      <form noValidate className="space-y-4" onSubmit={handleSubmit(async (v) => {
        try { await api("/api/organizations/me", { method: "PATCH", body: v }); toast.success("Profile updated"); }
        catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); applyServerErrors(e, setError as never); }
      })}>
        <Field label="Login email" hint="Email can't be changed"><Input value={email} disabled readOnly /></Field>
        <Field label="Organization name" required error={errors.name?.message}><Input {...register("name")} /></Field>
        <Field label="Phone" required error={errors.phone?.message}><Input {...register("phone")} /></Field>
        <Field label="Website" error={errors.website?.message}><Input placeholder="https://" {...register("website")} /></Field>
        <Field label="Description" error={errors.description?.message}><Textarea {...register("description")} /></Field>
        <Field label="Logo"><Controller control={control} name="logoUrl" render={({ field }) => <ImageUpload shape="square" label="Logo" value={field.value} onChange={(v) => field.onChange(v)} />} /></Field>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
      </form>
    </Card>
  );
}
