import Link from "next/link";
import { ArrowRight, Check, Ticket, TrendingUp } from "lucide-react";
import { BTN, GRAD, eyebrow, steps } from "./data";
import { RegistrationDemo } from "./registration-demo";

/* Static, illustrative UI previews built from CSS/SVG (no stock images). */

export function TemplateMock({ kind }: { kind: "classic" | "modern" | "fest" }) {
  const cfg = {
    classic: { img: "/event-covers/workshop.jpg", title: "Design Systems Workshop", sub: "Sat, 14 Mar · Pune · 120 seats", accent: "#a855f7", price: "Free" },
    modern: { img: "/event-covers/technology.jpg", title: "NextWave Tech Summit", sub: "22 Apr · Bengaluru · 800 seats", accent: "#ec4899", price: "From ₹299" },
    fest: { img: "/event-covers/cultural.jpg", title: "Spectrum Fest 2026", sub: "5 May · Campus Arena · 2,000 seats", accent: "#ff6b6b", price: "From ₹149" },
  }[kind];
  return (
    <div aria-hidden className="card-shine overflow-hidden rounded-2xl border border-slate-200 bg-[#ece7f3] shadow-xl shadow-black/25">
      {/* browser chrome */}
      <div className="flex items-center gap-1.5 border-b border-black/10 bg-[#ece7f3] px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-[#ff6b6b]" /><span className="h-2 w-2 rounded-full bg-[#ff9f43]" /><span className="h-2 w-2 rounded-full bg-[#22c55e]" />
        <span className="ml-3 flex-1 truncate rounded-md bg-[#ffffff] px-2 py-0.5 text-[10px] text-[#6b5f7a]">eventhub.app/event/{kind === "fest" ? "spectrum-fest" : kind === "modern" ? "nextwave-summit" : "design-workshop"}</span>
      </div>
      <div className="relative h-[290px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cfg.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
        {kind === "classic" && <>
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 top-[110px] bg-[#faf7fd] p-4 text-[#1b1527]">
            <p className="font-display text-lg leading-tight">{cfg.title}</p>
            <p className="mt-1 text-[11px] text-[#6b5f7a]">{cfg.sub}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold">
              {["General", "Student", "VIP"].map((t) => <span key={t} className="rounded-lg border border-[#e4dcef] bg-[#ffffff] py-2 text-[#1b1527]">{t}</span>)}
            </div>
            <span className="mt-3 inline-flex rounded-full px-4 py-1.5 text-[11px] font-semibold text-white" style={{ background: cfg.accent }}>Register · {cfg.price}</span>
          </div>
        </>}
        {kind === "modern" && <>
          <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/90 via-[#ec4899]/80 to-[#ff6b6b]/70" />
          <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
            <span className="w-fit rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold backdrop-blur">Conference</span>
            <div>
              <p className="font-display text-2xl font-bold leading-tight">{cfg.title}</p>
              <p className="mt-1 text-[11px] text-white/85">{cfg.sub}</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full bg-[#ffffff] px-4 py-1.5 text-[11px] font-bold text-[#ec4899]">Get tickets</span>
                <span className="rounded-full border border-white/50 px-3 py-1.5 text-[11px] font-semibold">{cfg.price}</span>
              </div>
            </div>
          </div>
        </>}
        {kind === "fest" && <>
          <div className="absolute inset-0 bg-gradient-to-t from-[#171321] via-[#171321]/55 to-[#ff9f43]/20" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
            <span className="rounded-full border border-white/40 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest backdrop-blur">Live · Music · Dance</span>
            <p className="font-display mt-3 text-3xl font-extrabold leading-none">{cfg.title}</p>
            <p className="mt-2 text-[11px] text-white/80">{cfg.sub}</p>
            <span className="mt-4 rounded-full px-5 py-2 text-[11px] font-bold text-white shadow-lg" style={{ background: cfg.accent }}>Join the fest · {cfg.price}</span>
          </div>
        </>}
      </div>
    </div>
  );
}

export function AnalyticsMock() {
  const bars = [38, 52, 44, 66, 58, 80, 72, 94];
  const colors = ["#a855f7", "#ec4899", "#ff6b6b", "#ff9f43", "#facc15", "#a855f7", "#ec4899", "#ff6b6b"];
  const stats = [
    ["Registered", "248", "from-[#a855f7] to-[#ec4899]"],
    ["Seats left", "52", "from-[#ff6b6b] to-[#ff9f43]"],
    ["Today", "+17", "from-[#ff9f43] to-[#facc15]"],
  ];
  return (
    <div aria-hidden className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-black/30">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold">Event overview</p>
        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-medium text-emerald-700">Registration open</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {stats.map(([l, v, t]) => (
          <div key={l} className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-3">
            <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t}`} />
            <p className="text-[11px] text-slate-500">{l}</p>
            <p className={`bg-gradient-to-r ${t} bg-clip-text text-2xl font-bold text-transparent`}>{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-medium text-slate-500">Registrations, last 8 days</p>
        <svg viewBox="0 0 320 110" className="mt-2 h-28 w-full" role="presentation">
          <defs>
            <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ec4899" stopOpacity=".45" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="al" x1="0" x2="1">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="60%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#ff9f43" />
            </linearGradient>
          </defs>
          <path d="M0 90 L45 74 L90 82 L135 55 L180 62 L225 34 L270 42 L320 12 L320 110 L0 110 Z" fill="url(#ag)" />
          <path d="M0 90 L45 74 L90 82 L135 55 L180 62 L225 34 L270 42 L320 12" fill="none" stroke="url(#al)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="mt-4 flex h-16 items-end gap-2">
        {bars.map((h, i) => <div key={i} className="flex-1 rounded-t-md" style={{ height: `${h}%`, background: colors[i] }} />)}
      </div>
      <p className="mt-3 text-center text-[11px] text-slate-400">Illustrative sample data</p>
    </div>
  );
}

export function RegistrationMock() {
  return <RegistrationDemo />;
}

export function HeroCard() {
  return (
    <div className="floaty relative">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-[#a855f7]/30 via-[#ec4899]/20 to-[#ff9f43]/25 blur-2xl" />
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl shadow-black/40 sm:p-8">
        <p className={`${eyebrow} text-pink-400`}>Get started in minutes</p>
        <h2 className="mt-2 text-2xl font-bold leading-tight sm:text-3xl">Your next successful event starts here.</h2>
        <ol className="mt-6 space-y-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:border-pink-400/50">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${s.tone} text-white shadow-lg shadow-black/30`}><s.icon className="h-5 w-5" /></span>
              <div>
                <p className="font-semibold">{i + 1}. {s.title}</p>
                <p className="text-sm text-slate-500">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link href="/signup" className={`${BTN} mt-6 w-full py-4 text-base`}>Start for Free <ArrowRight className="h-4 w-4" /></Link>
        <p className="mt-3 text-center text-xs text-slate-500">No credit card required</p>
      </div>
      <div aria-hidden className="absolute -right-3 -top-4 hidden rotate-3 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-xl shadow-black/30 sm:flex">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500/20 text-emerald-600"><Check className="h-3.5 w-3.5" /></span>Registration confirmed
      </div>
      <div aria-hidden className="absolute -bottom-4 -left-3 hidden -rotate-2 items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 shadow-xl shadow-black/30 sm:flex">
        <TrendingUp className="h-4 w-4 text-orange-400" />Seats filling fast
      </div>
    </div>
  );
}
