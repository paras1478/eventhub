"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, ConfirmDialog } from "@/components/ui";
import { api } from "@/lib/client-api";

export function AdminAction({ url, body, label, danger, confirm }: { url: string; body: object; label: string; danger?: boolean; confirm: string }) {
  const router = useRouter(); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  async function go() { setBusy(true); try { await api(url, { method: "PATCH", body }); toast.success("Updated"); router.refresh(); setOpen(false); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); } finally { setBusy(false); } }
  return (<><Button size="sm" variant={danger ? "danger" : "outline"} onClick={() => setOpen(true)}>{label}</Button>
    <ConfirmDialog open={open} danger={danger} title={label} message={confirm} confirmLabel={label} loading={busy} onConfirm={go} onClose={() => setOpen(false)} /></>);
}
