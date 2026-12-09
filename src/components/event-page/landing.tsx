import { CalendarDays, Clock, Globe, Mail, MapPin, Phone, Ticket, Users } from "lucide-react";
import { FONT_STACKS, SECTION_LABELS, type Section } from "@/lib/page-config";
import { formatDate, formatDateTime, formatPrice } from "@/lib/utils";
import { RegistrationForm } from "./registration-form";
import type { LandingProps } from "./types";

const t = (iso: string, tz: string) => new Date(iso).toLocaleTimeString("en-IN", { timeStyle: "short", timeZone: tz });

const RAD = { sm: "rounded-md", md: "rounded-xl", xl: "rounded-3xl" } as const;
const BTN = { rounded: "rounded-lg", pill: "rounded-full", square: "rounded-none" } as const;

/** Only YouTube / Vimeo links are embedded (as an iframe on their own domains); anything else is ignored. */
function embedUrl(u: string | null) {
  if (!u) return null;
  try {
    const x = new URL(u); const h = x.hostname.replace(/^www\./, "");
    if (h === "youtu.be") return `https://www.youtube.com/embed/${x.pathname.slice(1)}`;
    if (h === "youtube.com" && x.searchParams.get("v")) return `https://www.youtube.com/embed/${x.searchParams.get("v")}`;
    if (h === "vimeo.com" && /^\/\d+$/.test(x.pathname)) return `https://player.vimeo.com/video${x.pathname}`;
  } catch { /* invalid URL */ }
  return null;
}

function SectionBlock({ s, p, dark, ev, rad }: { s: Section; p: string; dark: boolean; ev: LandingProps["event"]; rad: string }) {
  const muted = dark ? "text-slate-300" : "text-slate-600";
  const card = dark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white";
  const title = s.title || SECTION_LABELS[s.type];
  let body: React.ReactNode = null;

  if (s.type === "about" || s.type === "contact") {
    const extra = s.type === "contact" ? (
      <ul className={`mt-3 space-y-1.5 text-sm ${muted}`}>
        <li className="flex items-center gap-2"><Users className="h-4 w-4" />{ev.organizerName}</li>
        <li className="flex items-center gap-2"><Mail className="h-4 w-4" /><a className="underline" href={`mailto:${ev.contactEmail}`}>{ev.contactEmail}</a></li>
        {ev.contactPhone && <li className="flex items-center gap-2"><Phone className="h-4 w-4" />{ev.contactPhone}</li>}</ul>) : null;
    const text = s.body || (s.type === "about" ? ev.description : "");
    body = <>{text && <p className={`whitespace-pre-line leading-relaxed ${muted}`}>{text}</p>}{extra}</>;
  } else if (s.type === "venue") {
    const addr = [ev.venue, ev.address, ev.city, ev.state, ev.country].filter(Boolean).join(", ");
    body = <div className={muted}>{ev.mode === "ONLINE" ? <p>This is an online event. Joining details are sent after you register.</p> : <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{addr || "To be announced"}</p>}
      {s.body && <p className="mt-3 whitespace-pre-line">{s.body}</p>}</div>;
  } else if (s.type === "schedule") {
    body = s.items.length === 0 ? null : <ol className={`space-y-3 border-l-2 pl-5`} style={{ borderColor: p }}>{s.items.map((i, k) => (
      <li key={k} className="relative"><span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full" style={{ background: p }} />
        {i.subtitle && <p className="text-sm font-semibold" style={{ color: p }}>{i.subtitle}</p>}<p className="font-medium">{i.title}</p>{i.text && <p className={`text-sm ${muted}`}>{i.text}</p>}</li>))}</ol>;
  } else if (s.type === "speakers") {
    body = s.items.length === 0 ? null : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{s.items.map((i, k) => (
      <div key={k} className={`${rad} border p-4 text-center ${card}`}>
        <div className="mx-auto mb-3 h-20 w-20 overflow-hidden rounded-full bg-slate-200">{/* eslint-disable-next-line @next/next/no-img-element */}{i.imageUrl ? <img src={i.imageUrl} alt={i.title} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-2xl font-bold text-slate-400">{i.title.charAt(0)}</div>}</div>
        <p className="font-semibold">{i.title}</p>{i.subtitle && <p className="text-sm" style={{ color: p }}>{i.subtitle}</p>}{i.text && <p className={`mt-2 text-sm ${muted}`}>{i.text}</p>}</div>))}</div>;
  } else if (s.type === "sponsors") {
    body = s.items.length === 0 ? null : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{s.items.map((i, k) => {
      const inner = <div className={`flex h-24 flex-col items-center justify-center gap-1 ${rad} border p-3 ${card}`}>{/* eslint-disable-next-line @next/next/no-img-element */}{i.imageUrl ? <img src={i.imageUrl} alt={i.title} className="max-h-12 max-w-full object-contain" /> : null}<span className="text-sm font-medium">{i.title}</span></div>;
      return i.link ? <a key={k} href={i.link} target="_blank" rel="noopener noreferrer nofollow">{inner}</a> : <div key={k}>{inner}</div>; })}</div>;
  } else if (s.type === "faqs") {
    body = s.items.length === 0 ? null : <div className="space-y-2">{s.items.map((i, k) => (
      <details key={k} className={`group ${rad} border p-4 ${card}`}><summary className="cursor-pointer list-none font-medium">{i.title}</summary><p className={`mt-2 text-sm ${muted}`}>{i.text}</p></details>))}</div>;
  }
  if (!body) return null;
  return <section className="scroll-mt-20"><h2 className="mb-4 text-2xl font-bold">{title}</h2>{body}</section>;
}

export function EventLanding({ event: ev, page, fields, availability, preview }: LandingProps) {
  const { primary: p, accent: a, font, mode } = page.theme;
  const btnColor = page.theme.button || p;
  const btnRad = BTN[page.theme.buttonStyle];
  const rad = RAD[page.theme.radius];
  const embed = embedUrl(ev.promoVideoUrl);
  const dark = mode === "dark";
  const muted = dark ? "text-slate-300" : "text-slate-600";
  const where = ev.mode === "ONLINE" ? "Online event" : [ev.venue, ev.city].filter(Boolean).join(", ") || "Venue to be announced";
  const heading = page.heroHeading || ev.title;
  const sub = page.heroSubheading || ev.shortDescription;
  const sameDay = formatDate(ev.startAt, ev.timezone) === formatDate(ev.endAt, ev.timezone);
  const modern = page.template === "modern";
  const fest = page.template === "fest";
  const totalLeft = availability.tickets.reduce((s, x) => s + x.remaining, 0);
  const prices = availability.tickets.map((x) => x.price);
  const lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0;
  const priceLabel = hi === 0 ? "Free" : lo === hi ? formatPrice(lo) : lo === 0 ? `Free – ${formatPrice(hi)}` : `${formatPrice(lo)} – ${formatPrice(hi)}`;

  const meta = (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 text-sm ${modern ? "text-white/90" : muted}`}>
      <li className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{formatDate(ev.startAt, ev.timezone)}{!sameDay && ` – ${formatDate(ev.endAt, ev.timezone)}`}</li>
      <li className="flex items-center gap-2"><Clock className="h-4 w-4" />{t(ev.startAt, ev.timezone)} – {t(ev.endAt, ev.timezone)}</li>
      <li className="flex items-center gap-2">{ev.mode === "ONLINE" ? <Globe className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}{where}</li>
    </ul>
  );

  return (
    <div style={{ fontFamily: FONT_STACKS[font], background: page.theme.background || (dark ? "rgba(23,19,33,.58)" : "rgba(250,247,253,.78)"), color: page.theme.text || (dark ? "#faf7fd" : "#171321") }} className={`min-h-screen ${dark ? "dark-scope" : "light-scope"}`}>
      {preview && <div className="sticky top-0 z-40 bg-amber-400 px-4 py-2 text-center text-sm font-medium text-amber-950">Preview — this is how your page looks. Registration is disabled here.</div>}
      {fest ? (
        <header className="relative overflow-hidden text-center text-white" style={{ background: `radial-gradient(circle at 20% 15%, ${a}, transparent 55%), radial-gradient(circle at 85% 85%, ${p}, transparent 55%), #171321` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {ev.bannerUrl && <img src={ev.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
          <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 py-20 sm:py-28">
            {(ev.logoUrl || ev.organization.logoUrl) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={(ev.logoUrl || ev.organization.logoUrl)!} alt="" className="mb-5 h-16 w-16 rounded-2xl bg-white/20 object-cover" />}
            <span className="rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest">{ev.categoryName ?? ev.organization.name}</span>
            <h1 className="font-display mt-5 text-5xl font-black leading-none tracking-tight sm:text-7xl">{heading}</h1>
            {sub && <p className="mt-5 max-w-2xl text-lg text-white/85">{sub}</p>}
            <div className="mt-6 flex justify-center">{meta}</div>
            <a href="#register" className={`mt-8 inline-block px-8 py-3.5 font-bold shadow-xl ${btnRad}`} style={{ background: btnColor, color: "#fff" }}>Register now</a>
          </div>
        </header>
      ) : modern ? (
        <header className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${p}, ${a})` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {ev.bannerUrl && <img src={ev.bannerUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-overlay" />}
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24">
            <div className="mb-4 flex items-center gap-3">{/* eslint-disable-next-line @next/next/no-img-element */}{(ev.logoUrl || ev.organization.logoUrl) && <img src={(ev.logoUrl || ev.organization.logoUrl)!} alt="" className="h-10 w-10 rounded-lg bg-white/20 object-cover" />}
              <span className="text-sm font-medium opacity-90">{ev.organization.name}{ev.categoryName && ` · ${ev.categoryName}`}</span></div>
            <h1 className="font-display max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">{heading}</h1>
            {sub && <p className="mt-4 max-w-2xl text-lg text-white/90">{sub}</p>}
            <div className="mt-6">{meta}</div>
            <a href="#register" className={`mt-8 inline-block bg-white px-6 py-3 font-semibold shadow-lg ${btnRad}`} style={{ color: btnColor }}>Register now</a>
          </div>
        </header>
      ) : (
        <header>
          <div className="h-48 w-full sm:h-72" style={{ background: `linear-gradient(135deg, ${p}33, ${a}33)` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {ev.bannerUrl && <img src={ev.bannerUrl} alt="" className="h-full w-full object-cover" />}</div>
          <div className="mx-auto max-w-6xl px-4 py-8">
            <div className="flex items-start gap-4">{/* eslint-disable-next-line @next/next/no-img-element */}{(ev.logoUrl || ev.organization.logoUrl) && <img src={(ev.logoUrl || ev.organization.logoUrl)!} alt="" className="-mt-14 h-20 w-20 rounded-xl border-4 object-cover shadow" style={{ borderColor: dark ? "#171321" : "#fff", background: "#fff" }} />}
              <div><p className="text-sm font-medium" style={{ color: p }}>{ev.organization.name}{ev.categoryName && ` · ${ev.categoryName}`}</p>
                <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">{heading}</h1></div></div>
            {sub && <p className={`mt-4 max-w-3xl text-lg ${muted}`}>{sub}</p>}<div className="mt-5">{meta}</div>
          </div>
        </header>
      )}

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-12">
          {page.highlights.length > 0 && (
            <section><h2 className="mb-4 text-2xl font-bold">Highlights</h2>
              <div className="grid gap-3 sm:grid-cols-2">{page.highlights.map((h, i) => (
                <div key={i} className={`flex items-start gap-3 ${rad} border p-4 ${dark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"}`}>
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ background: p }}>{i + 1}</span><span>{h}</span></div>))}</div></section>)}
          {ev.tags.length > 0 && <div className="flex flex-wrap gap-2">{ev.tags.map((t) => <span key={t} className="rounded-full px-3 py-1 text-xs font-medium" style={{ background: `${p}22`, color: p }}>#{t}</span>)}</div>}
          {embed && <section><h2 className="mb-4 text-2xl font-bold">Watch the promo</h2><div className={`aspect-video overflow-hidden border ${rad}`}><iframe src={embed} title="Promotional video" className="h-full w-full" loading="lazy" allow="fullscreen; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" /></div></section>}
          {page.sections.filter((s) => s.visible !== false).map((s) => <SectionBlock key={s.id} s={s} p={p} dark={dark} ev={ev} rad={rad} />)}
          {ev.galleryUrls.length > 0 && <section><h2 className="mb-4 text-2xl font-bold">Gallery</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{ev.galleryUrls.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u + i} src={u} alt="" loading="lazy" className={`aspect-[4/3] w-full object-cover ${rad}`} />))}</div></section>}
        </div>

        <aside id="register" className="lg:sticky lg:top-6 lg:self-start">
          <div className={`${rad === "rounded-md" ? "rounded-lg" : "rounded-2xl"} border p-5 shadow-sm ${dark ? "border-slate-700 bg-slate-800" : "border-slate-200 bg-white"}`}>
            <h2 className="flex items-center gap-2 text-xl font-bold"><Ticket className="h-5 w-5" style={{ color: p }} />Register</h2>
            <dl className={`mt-3 space-y-1 text-sm ${muted}`}>
              <div className="flex justify-between"><dt>Seats left</dt><dd className="font-semibold" style={{ color: totalLeft > 0 ? p : "#dc2626" }}>{totalLeft}</dd></div>
              <div className="flex justify-between"><dt>Registration closes</dt><dd>{formatDateTime(ev.registrationEndsAt ?? ev.endAt, ev.timezone)}</dd></div>
              <div className="flex justify-between"><dt>Price</dt><dd className={`font-semibold ${priceLabel === "Free" ? "text-emerald-600" : ""}`} style={priceLabel === "Free" ? undefined : { color: p }}>{priceLabel}</dd></div></dl>
            <div className="mt-5"><RegistrationForm eventId={ev.id} slug={ev.slug} fields={fields} availability={availability} color={p} buttonColor={btnColor} buttonClass={btnRad} dark={dark} disabled={!!preview} /></div>
          </div>
        </aside>
      </div>
      <footer className={`border-t py-6 text-center text-sm ${dark ? "border-slate-800 text-slate-400" : "border-slate-200 text-slate-500"}`}>Hosted by {ev.organization.name} · Powered by EventHub</footer>
    </div>
  );
}
