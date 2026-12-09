"use client";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button, Card, CardHeader, Field, Input } from "@/components/ui";
import { api, applyServerErrors } from "@/lib/client-api";
import { ticketsSchema } from "@/lib/validators";

type V = z.input<typeof ticketsSchema>;
const PRESETS = [
  { name: "General Pass", description: "Standard entry", quantity: 100, price: 299 },
  { name: "Student Pass", description: "Valid student ID required", quantity: 50, price: 149 },
  { name: "VIP Pass", description: "Priority seating and perks", quantity: 20, price: 999 },
];
export function TicketsEditor({ eventId, initial, taken, maxRegistrations }: { eventId: string; initial: V["tickets"]; taken: Record<string, number>; maxRegistrations: number | null }) {
  const router = useRouter();
  const { register, control, handleSubmit, watch, setError, formState: { errors, isSubmitting } } = useForm<V>({ resolver: zodResolver(ticketsSchema), defaultValues: { tickets: initial } });
  const { fields, append, remove } = useFieldArray({ control, name: "tickets" });
  const names = watch("tickets").map((t) => (t.name || "").trim().toLowerCase());
  const total = watch("tickets").reduce((a, t) => a + (Number(t.quantity) || 0), 0);

  return (
    <form noValidate onSubmit={handleSubmit(async (v) => {
      try { await api(`/api/events/${eventId}/tickets`, { method: "PUT", body: v }); toast.success("Ticket categories saved"); router.refresh(); }
      catch (e) { toast.error(e instanceof Error ? e.message : "Save failed"); applyServerErrors(e, setError as never); }
    })}>
      <Card><CardHeader title="Ticket categories" description="Each category has its own seat count and an optional price. Registration closes automatically when seats run out." />
        <div className="space-y-3 p-5">
          {fields.length === 0 && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Add at least one category — e.g. General, Student Pass or VIP.</p>}
          {fields.map((f, i) => {
            const id = initial[i]?.id;
            return (
              <div key={f.id} className="grid gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_1.3fr_110px_130px_auto]">
                <Field label="Name" error={errors.tickets?.[i]?.name?.message}><Input {...register(`tickets.${i}.name`)} placeholder="General" /></Field>
                <Field label="Description" error={errors.tickets?.[i]?.description?.message}><Input {...register(`tickets.${i}.description`)} placeholder="Optional" /></Field>
                <Field label="Seats" error={errors.tickets?.[i]?.quantity?.message} hint={id && taken[id] ? `${taken[id]} taken` : undefined}><Input type="number" min={1} {...register(`tickets.${i}.quantity`)} /></Field>
                <Field label="Price (₹)" error={errors.tickets?.[i]?.price?.message} hint="0 = Free"><Input type="number" min={0} step={1} {...register(`tickets.${i}.price`)} /></Field>
                <Button type="button" variant="ghost" aria-label="Remove category" className="self-end text-red-600" onClick={() => remove(i)}><Trash2 className="h-4 w-4" /></Button>
              </div>);
          })}
          <p className="rounded-lg border border-orange-500/30 bg-orange-500/10 p-3 text-xs text-slate-600">Prices are shown to attendees, but EventHub does not collect payments online. Tell attendees how to pay (for example at the venue or through your own link) in your event description.</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => append({ name: "", description: "", quantity: 50, price: 0 })}><Plus className="h-4 w-4" />Add category</Button>
              {PRESETS.map((p) => (
                <Button key={p.name} type="button" variant="outline" disabled={names.includes(p.name.toLowerCase())} onClick={() => append({ ...p })}>+ {p.name}</Button>))}
            </div>
            <p className="text-sm text-slate-500">Total seats across categories: <b>{total}</b>{maxRegistrations ? <> · event limit <b>{maxRegistrations}</b> (the smaller applies)</> : null}</p>
          </div>
        </div></Card>
      <div className="mt-6 flex justify-end"><Button type="submit" size="lg" loading={isSubmitting}>Save tickets</Button></div>
    </form>
  );
}
