"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Alert, Button, Card, CardHeader, ConfirmDialog } from "@/components/ui";
import { api, ApiClientError } from "@/lib/client-api";

type Act = "publish" | "unpublish" | "close_registration" | "open_registration" | "cancel" | "delete";
export function EventActions({ eventId, status, registrationClosed, slug, problems }: { eventId: string; status: string; registrationClosed: boolean; slug: string; problems: string[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<Act | null>(null);
  const [confirm, setConfirm] = useState<Act | null>(null);
  const [serverProblems, setServerProblems] = useState<string[]>([]);

  async function run(a: Act) {
    setBusy(a);
    try {
      if (a === "delete") { await api(`/api/events/${eventId}`, { method: "DELETE" }); toast.success("Event deleted"); router.push("/dashboard/events"); router.refresh(); return; }
      await api(`/api/events/${eventId}/publish`, { body: { action: a } });
      toast.success({ publish: "Event published", unpublish: "Event unpublished", close_registration: "Registrations closed", open_registration: "Registrations reopened", cancel: "Event cancelled" }[a]);
      setServerProblems([]); router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
      if (e instanceof ApiClientError && Array.isArray((e.details as { problems?: string[] })?.problems)) setServerProblems((e.details as { problems: string[] }).problems);
    } finally { setBusy(null); setConfirm(null); }
  }
  const url = typeof window !== "undefined" ? `${window.location.origin}/event/${slug}` : `/event/${slug}`;
  const shown = serverProblems.length ? serverProblems : problems;
  const taken = status === "TAKEN_DOWN";

  return (
    <Card><CardHeader title="Publishing" />
      <div className="space-y-3 p-5">
        {taken && <Alert>This event was taken down by the platform administrator.</Alert>}
        {status === "PUBLISHED" && <div className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-xs"><code className="flex-1 truncate">{url}</code>
          <button aria-label="Copy link" onClick={() => { navigator.clipboard.writeText(url); toast.success("Link copied"); }}><Copy className="h-4 w-4 text-slate-500" /></button></div>}
        {status !== "PUBLISHED" && status !== "CANCELLED" && !taken && (<>
          {shown.length > 0 && <Alert tone="amber"><p className="mb-1 font-medium">Before publishing:</p><ul className="list-disc pl-5">{shown.map((p) => <li key={p}>{p}</li>)}</ul></Alert>}
          <Button className="w-full" loading={busy === "publish"} onClick={() => run("publish")}>Publish event</Button></>)}
        {status === "PUBLISHED" && (<>
          <Button className="w-full" variant="outline" loading={busy === (registrationClosed ? "open_registration" : "close_registration")}
            onClick={() => run(registrationClosed ? "open_registration" : "close_registration")}>{registrationClosed ? "Reopen registrations" : "Close registrations"}</Button>
          <Button className="w-full" variant="outline" onClick={() => setConfirm("unpublish")}>Unpublish</Button></>)}
        {(status === "PUBLISHED" || status === "DRAFT") && <Button className="w-full" variant="ghost" onClick={() => setConfirm("cancel")}>Cancel event</Button>}
        <Button className="w-full" variant="ghost" onClick={() => setConfirm("delete")}><span className="text-red-600">Delete event</span></Button>
      </div>
      <ConfirmDialog open={confirm === "unpublish"} title="Unpublish event?" message="The public page will stop working until you publish again. Existing registrations are kept." confirmLabel="Unpublish" loading={busy === "unpublish"} onConfirm={() => run("unpublish")} onClose={() => setConfirm(null)} />
      <ConfirmDialog open={confirm === "cancel"} danger title="Cancel this event?" message="The public page is removed and no new registrations are accepted. Registrations are kept for your records." confirmLabel="Cancel event" loading={busy === "cancel"} onConfirm={() => run("cancel")} onClose={() => setConfirm(null)} />
      <ConfirmDialog open={confirm === "delete"} danger title="Delete this event permanently?" message="This permanently deletes the event, its landing page, ticket categories and ALL registrations. This cannot be undone." confirmLabel="Delete forever" loading={busy === "delete"} onConfirm={() => run("delete")} onClose={() => setConfirm(null)} />
    </Card>
  );
}
