"use client";
import { useState } from "react";
import { useForm, Controller, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { Button, Card, CardHeader, Field, Input, Select, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { api, applyServerErrors } from "@/lib/client-api";
import { eventSchema } from "@/lib/validators";
import { cn } from "@/lib/utils";

type V = z.input<typeof eventSchema>;
const TZS = ["Asia/Kolkata", "UTC", "America/New_York", "America/Los_Angeles", "Europe/London", "Europe/Berlin", "Asia/Dubai", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

const STEPS: { title: string; hint: string; fields: FieldPath<V>[] }[] = [
  { title: "Basic information", hint: "Name, URL and description", fields: ["title", "slug", "categoryId", "tags", "shortDescription", "description"] },
  { title: "Date & location", hint: "When and where it happens", fields: ["startAt", "endAt", "timezone", "mode", "meetingUrl", "venue", "address", "city", "state", "pincode", "country"] },
  { title: "Organizer", hint: "Who attendees can contact", fields: ["organizerName", "contactEmail", "contactPhone"] },
  { title: "Event media", hint: "Banner, logo and gallery", fields: ["bannerUrl", "logoUrl", "galleryUrls", "promoVideoUrl"] },
  { title: "Registration", hint: "Window and capacity", fields: ["registrationStartsAt", "registrationEndsAt", "maxRegistrations"] },
];
const NEXT_STEPS = ["Ticket categories", "Landing page", "Registration form", "Preview & publish"];

function TagsInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const add = () => { const t = text.trim().replace(/,$/, ""); if (t && !value.includes(t) && value.length < 10) onChange([...value, t]); setText(""); };
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">{value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">{t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}><X className="h-3 w-3" /></button></span>))}</div>
      <Input className="mt-2" placeholder="Type a tag and press Enter" value={text} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } }} onBlur={add} />
    </div>
  );
}

export function EventForm({ eventId, initial, published }: { eventId?: string; initial?: Partial<V>; published?: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const cats = useQuery({ queryKey: ["categories"], queryFn: () => api<{ categories: { id: string; name: string }[] }>("/api/categories"), staleTime: Infinity });
  const { register, control, watch, handleSubmit, setError, trigger, formState: { errors, isSubmitting } } = useForm<V>({
    resolver: zodResolver(eventSchema),
    defaultValues: { mode: "OFFLINE", timezone: "Asia/Kolkata", country: "India", bannerUrl: "", logoUrl: "", tags: [], galleryUrls: [], promoVideoUrl: "", ...initial },
  });
  const mode = watch("mode");
  const last = STEPS.length - 1;
  const stepHasError = (i: number) => STEPS[i].fields.some((f) => errors[f as keyof typeof errors]);

  async function go(to: number) {
    if (to > step) { // moving forward: the current step must be valid
      if (!(await trigger(STEPS[step].fields))) return;
    }
    setStep(Math.max(0, Math.min(last, to)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(v: V) {
    if (!eventId && step < last) return go(step + 1); // Enter key on an early step = Next
    // datetime-local values are in the browser's zone: convert to absolute ISO instants before sending.
    const iso = (s?: string | null) => (s ? new Date(s).toISOString() : "");
    const body = { ...v, startAt: iso(v.startAt), endAt: iso(v.endAt), registrationStartsAt: iso(v.registrationStartsAt as string), registrationEndsAt: iso(v.registrationEndsAt as string) };
    try {
      if (eventId) { await api(`/api/events/${eventId}`, { method: "PATCH", body }); toast.success("Event saved"); router.refresh(); }
      else { const r = await api<{ event: { id: string } }>("/api/events", { body }); toast.success("Draft created — now set up tickets and your page"); router.push(`/dashboard/events/${r.event.id}`); }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); applyServerErrors(e, setError as never); }
  }
  async function onInvalid() { // jump to the first step that has an error
    const i = STEPS.findIndex((s) => s.fields.some((f) => errors[f as keyof typeof errors]));
    if (i >= 0) setStep(i);
  }
  const show = (i: number) => (i === step ? "" : "hidden");

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} noValidate className="space-y-6">
      <nav aria-label="Progress" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <ol className="flex items-center gap-2 overflow-x-auto">
          {STEPS.map((s, i) => {
            const done = i < step, current = i === step, bad = stepHasError(i);
            return (
              <li key={s.title} className="flex min-w-0 flex-1 items-center gap-2">
                <button type="button" onClick={() => (eventId || i <= step ? setStep(i) : go(i))} aria-current={current ? "step" : undefined}
                  className="flex min-w-0 items-center gap-2 text-left">
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors",
                    bad ? "bg-red-500 text-white" : done ? "bg-indigo-600 text-white" : current ? "bg-indigo-600 text-white ring-4 ring-indigo-500/25" : "bg-slate-100 text-slate-500")}>
                    {done && !bad ? <Check className="h-4 w-4" /> : i + 1}</span>
                  <span className="hidden min-w-0 lg:block"><span className={cn("block truncate text-sm font-medium", current ? "text-slate-900" : "text-slate-600")}>{s.title}</span><span className="block truncate text-xs text-slate-500">{s.hint}</span></span>
                </button>
                {i < last && <span className={cn("h-px flex-1 min-w-4", done ? "bg-indigo-500" : "bg-slate-200")} />}
              </li>);
          })}
        </ol>
        <p className="mt-3 text-xs text-slate-500 lg:hidden">Step {step + 1} of {STEPS.length}: <b className="text-slate-700">{STEPS[step].title}</b></p>
      </nav>

      <div className={show(0)}><Card><CardHeader title="Basic information" />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field className="sm:col-span-2" label="Event name" required error={errors.title?.message}><Input {...register("title")} /></Field>
          <Field label="Public URL" error={errors.slug?.message} hint={published ? "Unpublish to change the URL" : "Leave blank to generate from the name"}>
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-100 focus-within:ring-2 focus-within:ring-indigo-500/40"><span className="pl-3 text-sm text-slate-400">/event/</span>
              <input disabled={published} className="h-10 flex-1 rounded-r-lg bg-transparent px-1 text-sm outline-none disabled:text-slate-500" {...register("slug")} /></div></Field>
          <Field label="Category" error={errors.categoryId?.message}>
            <Select {...register("categoryId")}><option value="">Select…</option>{cats.data?.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field className="sm:col-span-2" label="Tags" hint="Up to 10. Shown on your event page" error={errors.tags?.message as string | undefined}>
            <Controller control={control} name="tags" render={({ field }) => <TagsInput value={field.value ?? []} onChange={field.onChange} />} /></Field>
          <Field className="sm:col-span-2" label="Short description" error={errors.shortDescription?.message} hint="Shown on cards and in search results"><Input maxLength={300} {...register("shortDescription")} /></Field>
          <Field className="sm:col-span-2" label="Description" error={errors.description?.message}><Textarea rows={5} {...register("description")} /></Field>
        </div></Card></div>

      <div className={show(1)}><Card><CardHeader title="Date & location" />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Starts" required error={errors.startAt?.message}><Input type="datetime-local" {...register("startAt")} /></Field>
          <Field label="Ends" required error={errors.endAt?.message}><Input type="datetime-local" {...register("endAt")} /></Field>
          <Field label="Time zone" hint="Used when displaying times to attendees"><Select {...register("timezone")}>{TZS.map((z) => <option key={z}>{z}</option>)}</Select></Field>
          <Field label="Format" required><Select {...register("mode")}><option value="OFFLINE">In person</option><option value="ONLINE">Online</option><option value="HYBRID">Hybrid</option></Select></Field>
          {mode !== "OFFLINE" && <Field className="sm:col-span-2" label="Meeting URL" error={errors.meetingUrl?.message} hint="Required to publish. Shown only on the confirmation page and email."><Input placeholder="https://meet.google.com/…" {...register("meetingUrl")} /></Field>}
          {mode !== "ONLINE" && <>
            <Field label="Venue name" error={errors.venue?.message} hint="Required to publish"><Input {...register("venue")} /></Field>
            <Field label="Address" error={errors.address?.message}><Input {...register("address")} /></Field>
            <Field label="City"><Input {...register("city")} /></Field><Field label="State"><Input {...register("state")} /></Field>
            <Field label="Pincode" error={errors.pincode?.message}><Input inputMode="numeric" {...register("pincode")} /></Field>
            <Field label="Country"><Input {...register("country")} /></Field></>}
        </div></Card></div>

      <div className={show(2)}><Card><CardHeader title="Organizer information" description="Displayed on your public event page." />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Organizer name" required error={errors.organizerName?.message}><Input {...register("organizerName")} /></Field>
          <Field label="Contact email" required error={errors.contactEmail?.message}><Input type="email" {...register("contactEmail")} /></Field>
          <Field label="Contact phone" error={errors.contactPhone?.message}><Input type="tel" {...register("contactPhone")} /></Field>
        </div></Card></div>

      <div className={show(3)}><Card><CardHeader title="Event media" description="JPG, PNG, WebP or GIF up to 3 MB each." />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Event banner" hint="Wide image, e.g. 1600×600"><Controller control={control} name="bannerUrl" render={({ field }) => <ImageUpload label="Upload banner" value={field.value} onChange={field.onChange} />} /></Field>
          <Field label="Event logo"><Controller control={control} name="logoUrl" render={({ field }) => <ImageUpload shape="square" label="Logo" value={field.value} onChange={field.onChange} />} /></Field>
          <Field className="sm:col-span-2" label="Gallery images" hint="Up to 8 photos" error={errors.galleryUrls?.message as string | undefined}>
            <Controller control={control} name="galleryUrls" render={({ field }) => {
              const urls = field.value ?? [];
              return (
                <div className="flex flex-wrap gap-3">
                  {urls.map((u, i) => <ImageUpload key={u + i} shape="square" value={u} onChange={(n) => field.onChange(n ? urls.map((x, j) => (j === i ? n : x)) : urls.filter((_, j) => j !== i))} />)}
                  {urls.length < 8 && <ImageUpload key={`add-${urls.length}`} shape="square" label="Add" value="" onChange={(n) => n && field.onChange([...urls, n])} />}
                </div>);
            }} /></Field>
          <Field className="sm:col-span-2" label="Promotional video URL" hint="YouTube or Vimeo link (optional)" error={errors.promoVideoUrl?.message}><Input placeholder="https://www.youtube.com/watch?v=…" {...register("promoVideoUrl")} /></Field>
        </div></Card></div>

      <div className={show(4)}>
        <Card><CardHeader title="Registration window & capacity" description="Ticket quantities are set in the next stage." />
          <div className="grid gap-4 p-5 sm:grid-cols-3">
            <Field label="Opens" error={errors.registrationStartsAt?.message} hint="Blank = open immediately"><Input type="datetime-local" {...register("registrationStartsAt")} /></Field>
            <Field label="Closes" error={errors.registrationEndsAt?.message} hint="Blank = until the event ends"><Input type="datetime-local" {...register("registrationEndsAt")} /></Field>
            <Field label="Max registrations" error={errors.maxRegistrations?.message} hint="Overall limit across all tickets"><Input type="number" min={1} {...register("maxRegistrations")} /></Field>
          </div></Card>
        {!eventId && <div className="mt-4 rounded-2xl border border-indigo-500/30 bg-indigo-50 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">What happens next</p>
          <p className="mt-1">Your event is saved as a draft. Then continue with: {NEXT_STEPS.map((n, i) => <span key={n}><b>{i + 6}. {n}</b>{i < NEXT_STEPS.length - 1 ? " → " : ""}</span>)}.</p></div>}
      </div>

      <div className="flex items-center justify-between">
        <Button type="button" variant="outline" size="lg" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft className="h-4 w-4" />Back</Button>
        <div className="flex gap-2">
          {eventId && <Button type="submit" size="lg" loading={isSubmitting}>Save changes</Button>}
          {step < last
            ? <Button type="button" size="lg" variant={eventId ? "outline" : "primary"} onClick={() => go(step + 1)}>Next<ArrowRight className="h-4 w-4" /></Button>
            : !eventId && <Button type="submit" size="lg" loading={isSubmitting}>Create draft & continue</Button>}
        </div>
      </div>
    </form>
  );
}
