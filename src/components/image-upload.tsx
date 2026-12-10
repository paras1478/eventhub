"use client";
import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/client-api";
import { Button, Spinner } from "@/components/ui";
import { cn } from "@/lib/utils";

export function ImageUpload({ value, onChange, label = "Upload image", shape = "wide", className }: {
  value?: string | null; onChange: (url: string) => void; label?: string; shape?: "wide" | "square" | "xl"; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function pick(f?: File) {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type)) return toast.error("Choose a JPG, PNG, WebP or GIF image");
    if (f.size > 3 * 1024 * 1024) return toast.error("Image must be 3 MB or smaller");
    setBusy(true);
    try { onChange(await uploadImage(f)); } catch (e) { toast.error(e instanceof Error ? e.message : "Upload failed"); }
    finally { setBusy(false); if (ref.current) ref.current.value = ""; }
  }

  return (
    <div className={className}>
      <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
      {value ? (
        <div className={cn("relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50", shape === "wide" ? "aspect-[16/6]" : shape === "xl" ? "h-40 w-40 rounded-2xl" : "h-24 w-24")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="h-full w-full object-cover" />
          <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="absolute right-1.5 top-1.5 rounded-full bg-white/90 p-1 shadow hover:bg-white"><X className="h-4 w-4" /></button>
        </div>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} disabled={busy}
          className={cn("flex flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-slate-300 text-sm text-slate-500 hover:border-indigo-400 hover:text-indigo-600", shape === "wide" ? "aspect-[16/6] w-full" : shape === "xl" ? "h-40 w-40 rounded-2xl" : "h-24 w-24")}>
          {busy ? <Spinner /> : <ImagePlus className="h-5 w-5" />}<span>{busy ? "Uploading…" : label}</span>
        </button>
      )}
      {value && <Button type="button" size="sm" variant="ghost" className="mt-1" onClick={() => ref.current?.click()} loading={busy}>Replace</Button>}
    </div>
  );
}
