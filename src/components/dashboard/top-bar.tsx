"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronDown, LogOut, Plus, Settings, UserRound } from "lucide-react";
import { api } from "@/lib/client-api";
import { formatDateTime } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme-toggle";

type Reg = { id: string; name: string; createdAt: string; event: { title: string }; ticketCategory: { name: string } };
const SEEN_KEY = "eh-notif-seen";

// Last-seen timestamp lives in localStorage; useSyncExternalStore keeps it SSR-safe and in sync across tabs.
const subscribeSeen = (cb: () => void) => { window.addEventListener("storage", cb); window.addEventListener("eh-notif", cb); return () => { window.removeEventListener("storage", cb); window.removeEventListener("eh-notif", cb); }; };
const readSeen = () => Number(localStorage.getItem(SEEN_KEY)) || 0;

function useOutsideClose(open: boolean, node: HTMLDivElement | null, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const click = (e: MouseEvent) => { if (!node?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", click); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, [open, node, close]);
}

function Notifications() {
  const [open, setOpen] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  useOutsideClose(open, node, () => setOpen(false));
  const seen = useSyncExternalStore(subscribeSeen, readSeen, () => 0);
  const q = useQuery({ queryKey: ["notifications"], refetchInterval: 60_000, queryFn: () => api<{ registrations: Reg[] }>("/api/registrations?pageSize=6") });
  const items = q.data?.registrations ?? [];
  const unread = items.filter((r) => new Date(r.createdAt).getTime() > seen).length;
  function toggle() {
    if (!open) { localStorage.setItem(SEEN_KEY, String(Date.now())); window.dispatchEvent(new Event("eh-notif")); }
    setOpen(!open);
  }
  return (
    <div className="relative" ref={setNode}>
      <button type="button" onClick={toggle} aria-label={`Notifications${unread ? `, ${unread} new` : ""}`} aria-expanded={open}
        className="relative grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:border-indigo-400/60 hover:text-indigo-600">
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/30">
          <p className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">Recent registrations</p>
          {items.length === 0 ? <p className="px-4 py-8 text-center text-sm text-slate-500">{q.isLoading ? "Loading…" : "No registrations yet"}</p> : (
            <ul className="max-h-80 divide-y divide-slate-200 overflow-auto">{items.map((r) => (
              <li key={r.id} className="px-4 py-3 text-sm"><p className="font-medium">{r.name} <span className="font-normal text-slate-500">registered</span></p>
                <p className="truncate text-xs text-slate-500">{r.event.title} · {r.ticketCategory.name}</p><p className="mt-0.5 text-xs text-slate-400">{formatDateTime(r.createdAt)}</p></li>))}</ul>)}
          <Link href="/dashboard/participants" onClick={() => setOpen(false)} className="block border-t border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-indigo-600 hover:bg-slate-100">View all participants</Link>
        </div>)}
    </div>
  );
}

function ProfileMenu({ user, settingsHref, onLogout }: { user: { name: string; sub: string }; settingsHref?: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  useOutsideClose(open, node, () => setOpen(false));
  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="relative" ref={setNode}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu"
        className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 py-1 pl-1 pr-3 transition-colors hover:border-indigo-400/60">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-xs font-bold text-white">{initials || <UserRound className="h-4 w-4" />}</span>
        <span className="hidden max-w-[10rem] truncate text-sm font-medium sm:block">{user.name}</span><ChevronDown className="h-4 w-4 text-slate-500" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-black/30">
          <div className="border-b border-slate-200 px-4 py-3"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-slate-500">{user.sub}</p></div>
          {settingsHref && <Link role="menuitem" href={settingsHref} onClick={() => setOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-100"><Settings className="h-4 w-4" />Organization profile</Link>}
          <button role="menuitem" type="button" onClick={onLogout} className="flex w-full items-center gap-2 border-t border-slate-200 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-slate-100"><LogOut className="h-4 w-4" />Sign out</button>
        </div>)}
    </div>
  );
}

export function TopBar({ title, user, notify, createHref, settingsHref, onLogout }: {
  title: string; user: { name: string; sub: string }; notify?: boolean; createHref?: string; settingsHref?: string; onLogout: () => void }) {
  return (
    <div className="glass-header sticky top-0 z-30 hidden items-center justify-between border-b border-slate-200 px-8 py-3 lg:flex">
      <div className="flex items-center gap-3">
        <p className="font-display bg-gradient-to-r from-[#c084fc] via-[#f472b6] to-[#fb923c] bg-clip-text text-3xl font-bold leading-none tracking-tight text-transparent">{title}</p>
      </div>
      <div className="flex items-center gap-3">
        {createHref && <Link href={createHref} className="glow-btn inline-flex h-10 items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-500"><Plus className="h-4 w-4" />Create event</Link>}
        <ThemeToggle />
        {notify && <Notifications />}
        <ProfileMenu user={user} settingsHref={settingsHref} onLogout={onLogout} />
      </div>
    </div>
  );
}
