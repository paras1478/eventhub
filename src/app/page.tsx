import Link from "next/link";
import { ArrowRight, CalendarDays, Check, MapPin, Quote, Sparkles, Star } from "lucide-react";
import { Logo } from "@/components/auth/auth-shell";
import { Navbar } from "@/components/landing/navbar";
import { AnalyticsMock, HeroCard, RegistrationMock, TemplateMock } from "@/components/landing/mockups";
import { BTN, TONES3, audiences, eyebrow, features, highlights, steps, testimonials } from "@/components/landing/data";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  const dash = user ? (user.role === "PLATFORM_ADMIN" ? "/admin" : "/dashboard") : undefined;
  const start = dash ?? "/signup";
  return (
    <div className="min-h-screen text-slate-900">
      <Navbar dashHref={dash} />

      {/* ---------- Hero ---------- */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="grid-dots absolute inset-0 opacity-60" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 lg:grid-cols-[1.08fr_0.92fr] lg:pb-28 lg:pt-20">
          <div>
            <span className={`${eyebrow} inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-orange-300`}>
              <Sparkles className="h-3.5 w-3.5" />The smarter way to host events
            </span>
            <h1 className="font-display mt-6 text-5xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl xl:text-7xl">
              <span className="block text-white">Create events.</span>
              <span className="block bg-gradient-to-r from-[#ff6b6b] to-[#ff9f43] bg-clip-text text-transparent">Fill every seat.</span>
              <span className="block bg-gradient-to-r from-[#a855f7] via-[#d946ef] to-[#ec4899] bg-clip-text text-transparent">Make it unforgettable.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#c4b5d0]">
              From event creation to online registration, manage everything in one beautiful platform. Build your event page, customize registration forms, and track every attendee, effortlessly.
            </p>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {highlights.map((h) => (
                <li key={h.text} className="flex items-center gap-3 text-sm font-medium text-white/90">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br ${h.tone} text-white shadow-md shadow-black/30`}><h.icon className="h-4 w-4" /></span>
                  {h.text}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href={start} className={`${BTN} px-8 py-4 text-base`}>{dash ? "Go to Dashboard" : "Create an Event"} <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/events" className="shine-hover inline-flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-8 py-4 text-base font-semibold text-white">Explore Events</Link>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-[#c4b5d0]">
              <span className="flex text-[#facc15]">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-4 w-4 fill-current" />)}</span>
              Built for organizers, communities &amp; creators.
            </p>
          </div>
          <HeroCard />
        </div>
      </section>

      {/* ---------- Social proof ---------- */}
      <section className="border-b border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4">
          <p className="text-center text-sm font-medium text-slate-500">Made for every kind of gathering</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {audiences.map((a) => (
              <li key={a.label} className="shine-hover flex cursor-default items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold">
                <a.icon className={`h-4 w-4 ${a.color}`} />{a.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${eyebrow} text-pink-400`}>Platform features</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Everything you need to run a great event</h2>
          <p className="mt-4 text-slate-500">One simple platform from the first page view to the final attendee list.</p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <article key={f.title} className="card-shine group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
              <div aria-hidden className={`absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${f.tone} opacity-20 blur-2xl transition-opacity group-hover:opacity-40`} />
              <span className={`relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${f.tone} text-white shadow-lg shadow-black/30`}><f.icon className="h-6 w-6" /></span>
              <h3 className="relative mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-slate-500">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className={`${eyebrow} text-orange-400`}>How it works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">From idea to full house in three steps</h2>
          </div>
          <ol className="relative mt-16 grid gap-10 md:grid-cols-3">
            <div aria-hidden className="absolute left-[16%] right-[16%] top-9 hidden h-0.5 bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-[#ff9f43] opacity-50 md:block" />
            {steps.map((s, i) => (
              <li key={s.title} className="relative text-center">
                <span className={`relative mx-auto grid h-[72px] w-[72px] place-items-center rounded-3xl bg-gradient-to-br ${s.tone} text-white shadow-xl shadow-black/30`}><s.icon className="h-8 w-8" /></span>
                <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-400">Step {i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-slate-500">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Templates ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className={`${eyebrow} text-purple-400`}>Event templates</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">A page that fits your event</h2>
          <p className="mt-4 text-slate-500">Start from a template, then make it yours with colours, fonts, sections and your own banner.</p>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {([
            ["classic", "Classic", "Clean banner, calm content. Great for talks and workshops."],
            ["modern", "Modern", "A bold gradient hero for conferences and launches."],
            ["fest", "College fest", "High-energy poster style for fests and cultural nights."],
          ] as const).map(([k, n, d]) => (
            <div key={k} className="group">
              <TemplateMock kind={k} />
              <h3 className="mt-5 text-lg font-semibold">{n}</h3>
              <p className="mt-1 text-sm text-slate-500">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Registration & tickets ---------- */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 lg:grid-cols-2">
        <div>
          <p className={`${eyebrow} text-pink-400`}>Registration &amp; tickets</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Registration that never overbooks</h2>
          <p className="mt-4 text-slate-500">Attendees pick a ticket, fill the form you designed and get an instant confirmation with a unique ID and QR code.</p>
          <ul className="mt-8 space-y-4">
            {[
              "Multiple ticket categories, free or priced, with their own seat limits",
              "Seats are checked atomically, so two people can never take the last one",
              "Custom questions validated on the server, not just in the browser",
              "Confirmation email with a registration ID for every attendee",
            ].map((t, i) => (
              <li key={t} className="flex items-start gap-3">
                <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gradient-to-br ${TONES3[i]} text-white`}><Check className="h-3.5 w-3.5" /></span>
                <span className="text-slate-700">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mx-auto w-full max-w-md"><RegistrationMock /></div>
      </section>

      {/* ---------- Analytics ---------- */}
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-24 lg:grid-cols-2">
        <div className="order-2 mx-auto w-full max-w-md lg:order-1"><AnalyticsMock /></div>
        <div className="order-1 lg:order-2">
          <p className={`${eyebrow} text-orange-400`}>Analytics &amp; participants</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Know exactly how your event is doing</h2>
          <p className="mt-4 text-slate-500">Watch registrations arrive in real time, see which tickets are filling up, and search, filter and export every attendee with the answers they gave.</p>
          <dl className="mt-8 grid grid-cols-3 gap-4">
            {[["Live", "registration counts"], ["CSV", "one-click export"], ["QR", "ticket at check-in"]].map(([a, b], i) => (
              <div key={a} className="rounded-2xl border border-slate-200 bg-white p-4">
                <dt className={`bg-gradient-to-r ${TONES3[i]} bg-clip-text text-2xl font-bold text-transparent`}>{a}</dt>
                <dd className="mt-1 text-xs text-slate-500">{b}</dd>
              </div>
            ))}
          </dl>
          <Link href={start} className={`${BTN} mt-8 px-7 py-3.5`}>See it in your dashboard <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      {/* ---------- About + testimonials ---------- */}
      <section id="about" className="scroll-mt-20 border-y border-slate-200 bg-slate-50 py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className={`${eyebrow} text-pink-400`}>About EventHub</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">Built for people who run events</h2>
            <p className="mt-4 text-slate-500">EventHub is a free platform for organizers who want a beautiful event page and a clean attendee list, without juggling forms, spreadsheets and chat threads.</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <figure key={t.name} className="card-shine rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <Quote className={`h-8 w-8 ${["text-purple-400", "text-pink-400", "text-orange-400"][i]}`} />
                <blockquote className="mt-4 text-slate-700">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className={`grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br ${TONES3[i]} text-sm font-bold text-white`}>{t.name[0]}</span>
                  <span><span className="block text-sm font-semibold">{t.name}</span><span className="block text-xs text-slate-500">{t.role}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">Sample testimonials shown for design purposes.</p>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <div className="hero-bg relative overflow-hidden rounded-[2rem] border border-white/10 px-6 py-16 text-center text-white sm:px-12">
          <div className="grid-dots absolute inset-0 opacity-50" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Ready to create an <span className="bg-gradient-to-r from-[#ff6b6b] via-[#ff9f43] to-[#facc15] bg-clip-text text-transparent">unforgettable</span> event?
            </h2>
            <p className="mt-4 text-[#c4b5d0]">Create your organization, publish a page and start collecting registrations in minutes.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={start} className={`${BTN} px-8 py-4 text-base`}>{dash ? "Go to Dashboard" : "Get Started Free"} <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/events" className="shine-hover inline-flex items-center justify-center rounded-full border border-white/25 px-8 py-4 text-base font-semibold text-white">Explore Events</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-slate-500">Create events, fill every seat and make it unforgettable. Free to start for organizers.</p>
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-500"><MapPin className="h-4 w-4 text-pink-400" />Made for organizers everywhere</p>
          </div>
          {([
            ["Product", [["Features", "#features"], ["How it works", "#how"], ["About us", "#about"]]],
            ["Explore", [["Browse events", "/events"], ["This week", "/events?when=week"], ["This month", "/events?when=month"]]],
            ["Account", [["Log in", "/login"], ["Create an event", "/signup"], ["Forgot password", "/forgot-password"]]],
          ] as const).map(([h, links]) => (
            <div key={h}>
              <p className="text-sm font-semibold">{h}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
                {links.map(([l, href]) => <li key={l}><Link href={href} className="transition-colors hover:text-pink-400">{l}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 py-5 text-center text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />© {new Date().getFullYear()} EventHub. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
