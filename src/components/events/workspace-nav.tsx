"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ExternalLink, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui";
import { statusTone } from "@/lib/utils";

export function EventWorkspaceNav({ event, children }: { event: { id: string; title: string; slug: string; status: string; tickets: number; registrationClosed: boolean }; children: React.ReactNode }) {
  const path = usePathname();
  const base = `/dashboard/events/${event.id}`;
  const tabs = [
    { href: base, label: "Overview", exact: true },
    { href: `${base}/edit`, label: "1. Details" },
    { href: `${base}/page`, label: "2. Landing page" },
    { href: `${base}/form`, label: "3. Form" },
    { href: `${base}/tickets`, label: "4. Tickets" },
    { href: `${base}/participants`, label: "Participants" },
  ];
  return (
    <div>
      <Link href="/dashboard/events" className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-indigo-600"><ArrowLeft className="h-4 w-4" />All events</Link>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3"><h1 className="truncate text-2xl font-bold">{event.title}</h1>
          <Badge tone={statusTone(event.status)}>{event.status === "TAKEN_DOWN" ? "TAKEN DOWN" : event.status}</Badge></div>
        <div className="flex gap-2">
          <Link href={`${base}/preview`} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium hover:bg-slate-50"><Eye className="h-4 w-4" />Preview</Link>
          {event.status === "PUBLISHED" && <a href={`/event/${event.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700"><ExternalLink className="h-4 w-4" />Public page</a>}
        </div>
      </div>
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map((t) => {
          const active = t.exact ? path === t.href : path.startsWith(t.href);
          return <Link key={t.href} href={t.href} className={cn("whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", active ? "border-indigo-600 text-indigo-700" : "border-transparent text-slate-500 hover:text-slate-800")}>{t.label}</Link>;
        })}
      </div>
      {children}
    </div>
  );
}
