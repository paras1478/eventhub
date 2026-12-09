"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { api, ApiClientError } from "@/lib/client-api";
import { validateAnswers, type FieldDef } from "@/lib/forms";
import type { EventAvailability } from "@/lib/availability";
import { Spinner } from "@/components/ui";
import { formatPrice } from "@/lib/utils";

export function RegistrationForm({ eventId, slug, fields, availability, color, buttonColor, buttonClass, dark, disabled }: {
  buttonColor?: string; buttonClass?: string; eventId: string; slug: string; fields: FieldDef[]; availability: EventAvailability; color: string; dark?: boolean; disabled?: boolean }) {
  const router = useRouter();
  const [ticket, setTicket] = useState(availability.tickets.find((t) => !t.soldOut)?.id ?? "");
  const [vals, setVals] = useState<Record<string, string | string[]>>(() => Object.fromEntries(fields.filter((f) => f.defaultValue).map((f) => [f.key, f.type === "CHECKBOX" ? [f.defaultValue as string] : (f.defaultValue as string)])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!availability.open) return <div className="flex gap-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-800"><AlertCircle className="h-5 w-5 shrink-0" />{availability.reason}</div>;

  const set = (k: string, v: string | string[]) => { setVals((x) => ({ ...x, [k]: v })); setErrors((e) => { const { [k]: _, ...r } = e; return r; }); };
  const input = `w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 ${dark ? "border-slate-600 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-900"}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (disabled) return;
    setFormError("");
    const errs: Record<string, string> = {};
    if (!ticket) errs.ticketCategoryId = "Choose a ticket category";
    const check = validateAnswers(fields, vals);
    Object.assign(errs, check.errors);
    if (Object.keys(errs).length) return setErrors(errs);
    setBusy(true);
    try {
      const r = await api<{ registration: { code: string } }>(`/api/events/${eventId}/register`, { body: { ticketCategoryId: ticket, answers: vals } });
      router.push(`/event/${slug}/registered/${r.registration.code}`);
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiClientError) {
        setFormError(err.message);
        if (err.details) setErrors(Object.fromEntries(Object.entries(err.details).filter(([, v]) => typeof v === "string")) as Record<string, string>);
        if (err.status === 409) router.refresh(); // seats may have changed
      } else setFormError("Something went wrong. Please try again.");
    }
  }

  const err = (k: string) => (errors[k] ? <p role="alert" className="mt-1 text-xs font-medium text-red-500">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</div>}
      <fieldset><legend className="mb-2 text-sm font-medium">Ticket category <span className="text-red-500">*</span></legend>
        <div className="space-y-2">{availability.tickets.map((t) => (
          <label key={t.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm ${t.soldOut ? "cursor-not-allowed opacity-50" : ""} ${dark ? "border-slate-600" : "border-slate-200"}`} style={ticket === t.id ? { borderColor: color, boxShadow: `0 0 0 1px ${color}` } : undefined}>
            <input type="radio" name="ticket" className="h-4 w-4" style={{ accentColor: color }} disabled={t.soldOut} checked={ticket === t.id} onChange={() => setTicket(t.id)} />
            <span className="flex-1"><span className="font-medium">{t.name}<span className="ml-2 rounded-full px-2 py-0.5 text-[11px] font-bold" style={{ background: `${color}26`, color }}>{formatPrice(t.price)}</span></span>{t.description && <span className="block text-xs opacity-70">{t.description}</span>}</span>
            <span className={`text-xs font-medium ${t.soldOut ? "text-red-500" : ""}`}>{t.soldOut ? "Sold out" : `${t.remaining} left`}</span></label>))}</div>
        {err("ticketCategoryId")}</fieldset>

      {fields.map((f) => {
        const v = vals[f.key];
        const id = `f_${f.key}`;
        return (
          <div key={f.key}>
            <label htmlFor={id} className="mb-1 block text-sm font-medium">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>
            {f.type === "TEXTAREA" ? <textarea id={id} rows={3} className={input} value={(v as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} />
              : f.type === "SELECT" ? <select id={id} className={input} value={(v as string) ?? ""} onChange={(e) => set(f.key, e.target.value)}><option value="">Select…</option>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === "RADIO" ? <div className="space-y-1">{f.options?.map((o) => <label key={o} className="flex items-center gap-2 text-sm"><input type="radio" name={id} style={{ accentColor: color }} checked={v === o} onChange={() => set(f.key, o)} />{o}</label>)}</div>
              : f.type === "CHECKBOX" ? <div className="space-y-1">{f.options?.map((o) => { const arr = (v as string[]) ?? []; return <label key={o} className="flex items-center gap-2 text-sm"><input type="checkbox" style={{ accentColor: color }} checked={arr.includes(o)} onChange={(e) => set(f.key, e.target.checked ? [...arr, o] : arr.filter((x) => x !== o))} />{o}</label>; })}</div>
              : <input id={id} className={input} type={{ EMAIL: "email", PHONE: "tel", NUMBER: "number", DATE: "date", TEXT: "text" }[f.type as string] ?? "text"} autoComplete={f.key === "email" ? "email" : f.key === "full_name" ? "name" : f.key === "phone" ? "tel" : undefined}
                  value={(v as string) ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder={f.placeholder ?? undefined} />}
            {f.helpText && <p className="mt-1 text-xs opacity-70">{f.helpText}</p>}
            {err(f.key)}
          </div>);
      })}
      <button type="submit" disabled={busy || disabled} className={`flex h-11 w-full items-center justify-center gap-2 font-semibold text-white disabled:opacity-60 ${buttonClass ?? "rounded-lg"}`} style={{ background: buttonColor ?? color }}>
        {busy && <Spinner className="text-white" />}{disabled ? "Registration disabled in preview" : "Complete registration"}</button>
    </form>
  );
}
