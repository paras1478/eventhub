import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, CalendarDays, MapPin, Ticket, Globe } from "lucide-react";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { PrintButton } from "@/components/print-button";
import { formatDateTime, formatPrice } from "@/lib/utils";

export const metadata = { title: "Registration confirmed" };
export const dynamic = "force-dynamic";

export default async function Confirmed({ params }: { params: Promise<{ slug: string; code: string }> }) {
  const { slug, code } = await params;
  const reg = await db.registration.findFirst({
    where: { code, status: "CONFIRMED", event: { slug } },
    include: { ticketCategory: true, event: { include: { organization: { select: { name: true } } } } },
  });
  if (!reg) notFound();
  const e = reg.event;
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const qr = await QRCode.toDataURL(`${base}/event/${slug}/registered/${reg.code}`, { margin: 1, width: 240, color: { dark: "#171321", light: "#ffffff" } });
  const where = e.mode === "ONLINE" ? "Online" : [e.venue, e.address, e.city, e.state].filter(Boolean).join(", ") || "To be announced";
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-4 py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h1 className="mt-3 text-2xl font-bold">You&apos;re registered!</h1>
          <p className="mt-1 text-slate-600">Thanks {reg.name}. A confirmation email has been sent to <b>{reg.email}</b>.</p></div>
        <div className="mt-6 rounded-xl bg-indigo-50 p-4 text-center"><p className="text-xs uppercase tracking-wide text-indigo-600">Registration ID</p>
          <p className="mt-1 font-mono text-2xl font-bold tracking-wider text-indigo-900" data-testid="reg-code">{reg.code}</p></div>
        <div className="mt-5 flex flex-col items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt={`QR code for ticket ${reg.code}`} width={160} height={160} className="rounded-xl border border-slate-200 bg-white p-2" />
          <p className="text-xs text-slate-500">Show this QR code at check-in</p></div>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex gap-3"><CalendarDays className="h-5 w-5 shrink-0 text-slate-400" /><div><dt className="font-semibold">{e.title}</dt><dd className="text-slate-600">{formatDateTime(e.startAt, e.timezone)} ({e.timezone})</dd></div></div>
          <div className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-slate-400" /><dd className="text-slate-600">{where}</dd></div>
          <div className="flex gap-3"><Ticket className="h-5 w-5 shrink-0 text-slate-400" /><dd className="text-slate-600">{reg.ticketCategory.name} · {formatPrice(reg.ticketCategory.price)}</dd></div>
          {e.mode !== "OFFLINE" && e.meetingUrl && <div className="flex gap-3"><Globe className="h-5 w-5 shrink-0 text-slate-400" /><dd><a className="text-indigo-600 underline" href={e.meetingUrl} target="_blank" rel="noopener noreferrer">Join online</a></dd></div>}
        </dl>
        <p className="mt-6 text-xs text-slate-500">Organized by {e.organization.name}. Questions? <a className="underline" href={`mailto:${e.contactEmail}`}>{e.contactEmail}</a></p>
        <PrintButton />
        <Link href={`/event/${slug}`} className="mt-3 block print:hidden rounded-lg border border-slate-300 py-2.5 text-center text-sm font-medium hover:bg-slate-50">Back to event page</Link>
      </div>
    </main>
  );
}
