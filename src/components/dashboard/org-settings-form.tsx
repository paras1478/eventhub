"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { Globe, Mail, Phone } from "lucide-react";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { api, applyServerErrors } from "@/lib/client-api";
import { orgUpdateSchema } from "@/lib/validators";

type V = z.input<typeof orgUpdateSchema>;
export function OrgSettingsForm({ initial, email }: { initial: V; email: string }) {
  const { register, control, handleSubmit, setError, watch, formState: { errors, isSubmitting, isDirty } } = useForm<V>({ resolver: zodResolver(orgUpdateSchema), defaultValues: initial });
  const name = watch("name") || "Your organization";
  const website = watch("website");
  const phone = watch("phone");

  return (
    <form noValidate onSubmit={handleSubmit(async (v) => {
      try { await api("/api/organizations/me", { method: "PATCH", body: v }); toast.success("Profile updated"); }
      catch (e) { toast.error(e instanceof Error ? e.message : "Update failed"); applyServerErrors(e, setError as never); }
    })}>
      <div className="card-shine relative max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-black/20">
        <div aria-hidden className="h-24 bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#ff9f43] opacity-90" />
        <div className="grid gap-8 p-6 pt-0 sm:p-8 sm:pt-0 lg:grid-cols-[280px_1fr]">
          {/* Left: logo + identity */}
          <aside className="-mt-16 flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="rounded-3xl bg-gradient-to-br from-[#a855f7] via-[#ec4899] to-[#ff9f43] p-1 shadow-xl shadow-pink-500/30">
              <div className="rounded-[20px] bg-white p-1.5">
                <Controller control={control} name="logoUrl" render={({ field }) => <ImageUpload shape="xl" label="Upload logo" value={field.value} onChange={(v) => field.onChange(v)} />} />
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500">JPG, PNG, WebP or GIF · up to 3 MB</p>
            <h2 className="font-display mt-5 break-words text-2xl font-bold leading-tight">{name}</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-500">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-pink-400" /><span className="break-all">{email}</span></li>
              {phone && <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-orange-400" />{phone}</li>}
              {website && <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-purple-400" /><span className="break-all">{website}</span></li>}
            </ul>
          </aside>

          {/* Right: details */}
          <div className="space-y-5 pt-6">
            <div>
              <h3 className="font-display text-lg font-bold">Organization details</h3>
              <p className="text-sm text-slate-500">Shown on your public event pages.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Organization name" required error={errors.name?.message}><Input {...register("name")} /></Field>
              <Field label="Phone" required error={errors.phone?.message}><Input {...register("phone")} /></Field>
              <Field label="Login email" hint="Email can't be changed"><Input value={email} disabled readOnly /></Field>
              <Field label="Website" error={errors.website?.message}><Input placeholder="https://" {...register("website")} /></Field>
            </div>
            <Field label="Description" error={errors.description?.message}><Textarea rows={4} placeholder="Tell attendees about your organization" {...register("description")} /></Field>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5">
              {isDirty && <span className="text-xs text-amber-500">Unsaved changes</span>}
              <Button type="submit" size="lg" loading={isSubmitting} disabled={!isDirty}>Save changes</Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
