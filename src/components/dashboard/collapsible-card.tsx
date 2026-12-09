"use client";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

/** One-line panel: title + short summary, chevron on the right. Click to expand and see the details. */
export function CollapsibleCard({ title, summary, defaultOpen = false, children }: { title: string; summary?: React.ReactNode; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="card-shine rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left">
        <span className="font-heading text-base font-bold">{title}</span>
        {summary && <span className="hidden min-w-0 flex-1 truncate text-sm text-slate-500 sm:block">{summary}</span>}
        <span className="flex-1 sm:hidden" />
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition-transform duration-300 ${open ? "rotate-180 bg-gradient-to-br from-[#a855f7] to-[#ec4899] text-white" : ""}`}><ChevronDown className="h-4 w-4" /></span>
      </button>
      {open && <div id={id} className="border-t border-slate-200">{children}</div>}
    </div>
  );
}
