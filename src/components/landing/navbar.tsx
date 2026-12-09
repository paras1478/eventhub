"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/auth/auth-shell";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How It Works" },
  { href: "/events", label: "Explore Events" },
  { href: "#about", label: "About Us" },
];

export function Navbar({ dashHref }: { dashHref?: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  const cta = "glow-btn inline-flex items-center justify-center rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-5 py-2.5 text-sm font-semibold text-white";
  return (
    <header className={`glass-header sticky top-0 z-50 border-b transition-colors ${scrolled ? "border-slate-200 shadow-lg shadow-black/20" : "border-transparent"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 text-sm font-medium text-slate-600 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.label} href={l.href} className="rounded-full px-4 py-2 transition-colors hover:bg-slate-100 hover:text-slate-900">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {dashHref ? (
            <Link href={dashHref} className={`${cta} hidden sm:inline-flex`}>Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="hidden rounded-full px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:inline-flex">Log In</Link>
              <Link href="/signup" className={`${cta} hidden sm:inline-flex`}>Get Started</Link>
            </>
          )}
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-slate-100 lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-2 lg:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {LINKS.map((l) => (
              <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-slate-700 hover:bg-slate-100">{l.label}</Link>
            ))}
          </nav>
          <div className="mt-3 flex gap-2">
            {dashHref ? (
              <Link href={dashHref} className={`${cta} flex-1`}>Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="flex-1 rounded-full border border-slate-200 py-2.5 text-center text-sm font-semibold hover:bg-slate-100">Log In</Link>
                <Link href="/signup" className={`${cta} flex-1`}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
