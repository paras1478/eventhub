"use client";
import { useState } from "react";
import { Check, Ticket } from "lucide-react";
import { GRAD } from "./data";
import { formatPrice } from "@/lib/utils";

/** Interactive sample of the attendee registration card. Nothing is saved or sent: it only demonstrates the flow. */
const START = [
  { id: "general", name: "General Pass", price: 299, seats: 120 },
  { id: "student", name: "Student Pass", price: 149, seats: 20 },
  { id: "vip", name: "VIP Pass", price: 999, seats: 0 },
];
const FIELDS = [
  { key: "name", label: "Full name", type: "text", ph: "Your name" },
  { key: "email", label: "Email address", type: "email", ph: "you@example.com" },
  { key: "org", label: "College / Company", type: "text", ph: "Optional" },
] as const;

export function RegistrationDemo() {
  const [tickets, setTickets] = useState(START);
  const [sel, setSel] = useState("general");
  const [vals, setVals] = useState<Record<string, string>>({});
  const [err, setErr] = useState<Record<string, string>>({});
  const [done, setDone] = useState<{ code: string; ticket: string; price: number } | null>(null);
  const t = tickets.find((x) => x.id === sel)!;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!vals.name?.trim()) er.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(vals.email ?? "")) er.email = "Enter a valid email";
    setErr(er);
    if (Object.keys(er).length) return;
    setTickets((all) => all.map((x) => (x.id === sel ? { ...x, seats: x.seats - 1 } : x)));
    setDone({ code: `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, ticket: t.name, price: t.price });
  }
  function reset() {
    setDone(null); setVals({}); setErr({});
    const free = tickets.find((x) => x.seats > 0);
    if (free) setSel(free.id);
  }

  const input = "w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#a855f7] focus:outline-none focus:ring-2 focus:ring-[#a855f7]/30";

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-black/30">
      <p className="flex items-center gap-2 text-lg font-bold"><Ticket className="h-5 w-5 text-pink-400" />Register</p>
      {done ? (
        <div className="mt-4 text-center" role="status">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-500/20 text-emerald-500"><Check className="h-6 w-6" /></span>
          <p className="mt-3 text-lg font-bold">You&apos;re registered!</p>
          <p className="mt-1 text-sm text-slate-500">{done.ticket} · {formatPrice(done.price)}</p>
          <p className="mt-3 rounded-lg bg-slate-100 px-3 py-2 font-mono text-sm">{done.code}</p>
          <button type="button" onClick={reset} className={`glow-btn mt-4 w-full rounded-xl ${GRAD} py-3 text-sm font-semibold text-white`}>Try another registration</button>
          <p className="mt-3 text-[11px] text-slate-400">Interactive demo. Nothing is saved.</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="mt-4 space-y-2" role="radiogroup" aria-label="Ticket category">
            {tickets.map((x) => {
              const out = x.seats <= 0, on = sel === x.id;
              return (
                <button key={x.id} type="button" role="radio" aria-checked={on} disabled={out} onClick={() => setSel(x.id)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm transition ${on ? "border-[#a855f7] bg-[#a855f7]/10" : "border-slate-200 hover:border-[#a855f7]/50"} ${out ? "cursor-not-allowed opacity-60" : ""}`}>
                  <span className="flex items-center gap-3">
                    <span className={`h-4 w-4 rounded-full border-2 ${on ? "border-[#a855f7] bg-[#a855f7]" : "border-slate-300"}`} />
                    <span><span className="font-medium">{x.name}</span><span className="ml-2 rounded-full bg-[#a855f7]/15 px-2 py-0.5 text-[11px] font-bold text-[#a855f7]">{formatPrice(x.price)}</span></span>
                  </span>
                  <span className={`text-xs font-medium ${out ? "text-red-500" : "text-slate-500"}`}>{out ? "Sold out" : `${x.seats} seats left`}</span>
                </button>);
            })}
          </div>
          <div className="mt-4 space-y-3">
            {FIELDS.map((f) => (
              <div key={f.key}>
                <label htmlFor={`demo_${f.key}`} className="mb-1 block text-xs font-medium text-slate-500">{f.label}</label>
                <input id={`demo_${f.key}`} type={f.type} placeholder={f.ph} className={input} value={vals[f.key] ?? ""}
                  onChange={(e) => { setVals((v) => ({ ...v, [f.key]: e.target.value })); setErr((x) => ({ ...x, [f.key]: "" })); }} />
                {err[f.key] && <p role="alert" className="mt-1 text-xs font-medium text-red-500">{err[f.key]}</p>}
              </div>))}
          </div>
          <button type="submit" className={`glow-btn mt-4 w-full rounded-xl ${GRAD} py-3 text-sm font-semibold text-white`}>Complete registration · {formatPrice(t.price)}</button>
          <p className="mt-2 text-center text-[11px] text-slate-400">Interactive demo. Nothing is saved.</p>
        </form>)}
    </div>
  );
}
