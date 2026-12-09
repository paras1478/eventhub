"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2, Eye, EyeOff, Pencil, ChevronDown, Monitor, Tablet, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Field, Input, Select, Textarea } from "@/components/ui";
import { ImageUpload } from "@/components/image-upload";
import { api, ApiClientError } from "@/lib/client-api";
import { newSection, SECTION_LABELS, SECTION_TYPES, type PageConfig, type Section, type SectionType } from "@/lib/page-config";
import { cn } from "@/lib/utils";

type Item = Section["items"][number];
const blank = (): Item => ({ title: "", subtitle: "", text: "", imageUrl: "", link: "" });
const ITEM_LABELS: Record<string, { title: string; subtitle?: string; text?: string; image?: string; link?: string; add: string }> = {
  schedule: { title: "Session title", subtitle: "Time (e.g. 10:30 AM)", text: "Description", add: "Add session" },
  speakers: { title: "Name", subtitle: "Role / company", text: "Short bio", image: "Photo", add: "Add speaker" },
  sponsors: { title: "Sponsor name", image: "Logo", link: "Website URL", add: "Add sponsor" },
  faqs: { title: "Question", text: "Answer", add: "Add FAQ" },
};

const DEVICES = { desktop: { w: "100%", Icon: Monitor, label: "Desktop" }, tablet: { w: "820px", Icon: Tablet, label: "Tablet" }, mobile: { w: "390px", Icon: Smartphone, label: "Mobile" } } as const;

function ColorOpt({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Field label={label}>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={label} className="h-10 w-full cursor-pointer rounded-lg border border-slate-200 bg-transparent" value={value || "#a855f7"} onChange={(e) => onChange(e.target.value)} />
        {value ? <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>Auto</Button> : <span className="text-xs text-slate-500">Auto</span>}
      </div>
    </Field>);
}

/** Live preview: the real landing page in an <iframe> (true responsive widths), fed the unsaved config via postMessage. */
function PreviewPane({ eventId, cfg }: { eventId: string; cfg: PageConfig }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [device, setDevice] = useState<keyof typeof DEVICES>("desktop");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => { if (e.origin === window.location.origin && e.data?.type === "eh-ready" && e.source === frame.current?.contentWindow) setReady(true); };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);
  useEffect(() => { if (ready) frame.current?.contentWindow?.postMessage({ type: "eh-page", cfg }, window.location.origin); }, [cfg, ready, device]);
  return (
    <Card>
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <p className="text-sm font-semibold">Live preview</p>
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5" role="group" aria-label="Preview device">
          {(Object.keys(DEVICES) as (keyof typeof DEVICES)[]).map((k) => { const { Icon, label } = DEVICES[k]; return (
            <button key={k} type="button" aria-pressed={device === k} title={label} aria-label={label} onClick={() => { setDevice(k); setReady(false); }}
              className={cn("rounded-md p-1.5 transition-colors", device === k ? "bg-indigo-600 text-white" : "text-slate-500 hover:text-slate-900")}><Icon className="h-4 w-4" /></button>); })}
        </div>
      </div>
      <div className="flex justify-center overflow-auto bg-slate-50 p-3" style={{ height: "calc(100vh - 11rem)", minHeight: 420 }}>
        <iframe key={device} ref={frame} src={`/builder-preview/${eventId}`} title="Landing page preview" onLoad={() => setReady(true)}
          className="h-full rounded-lg border border-slate-200 bg-white shadow-sm transition-all" style={{ width: DEVICES[device].w, maxWidth: "100%" }} />
      </div>
    </Card>
  );
}

export function PageBuilder({ eventId, initial }: { eventId: string; initial: PageConfig }) {
  const router = useRouter();
  const [cfg, setCfg] = useState<PageConfig>(initial);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [open, setOpen] = useState<string | null>(initial.sections[0]?.id ?? null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  const update = (p: Partial<PageConfig>) => { setCfg((c) => ({ ...c, ...p })); setDirty(true); };
  const setSection = (id: string, p: Partial<Section>) => update({ sections: cfg.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) });
  const move = (i: number, d: -1 | 1) => { const n = [...cfg.sections]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; update({ sections: n }); };
  const setItem = (s: Section, k: number, p: Partial<Item>) => setSection(s.id, { items: s.items.map((it, j) => (j === k ? { ...it, ...p } : it)) });

  async function save() {
    setSaving(true);
    try { await api(`/api/events/${eventId}/page`, { method: "PUT", body: cfg }); toast.success("Landing page saved"); setDirty(false); router.refresh(); }
    catch (e) { toast.error(e instanceof ApiClientError && e.details ? `${e.message}: ${Object.values(e.details)[0]}` : e instanceof Error ? e.message : "Save failed"); }
    finally { setSaving(false); }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 xl:hidden">
          {([["edit", "Edit", Pencil], ["preview", "Live preview", Eye]] as const).map(([k, l, Icon]) => (
            <button key={k} onClick={() => setTab(k)} className={cn("inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium", tab === k ? "bg-indigo-600 text-white" : "text-slate-600")}><Icon className="h-4 w-4" />{l}</button>))}
        </div>
        <div className="flex items-center gap-3">{dirty && <span className="text-xs text-amber-600">Unsaved changes</span>}<Button loading={saving} onClick={save}>Save page</Button></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className={cn("min-w-0", tab === "preview" && "hidden xl:block")}>
        <div className="space-y-6">
          <Card><CardHeader title="Template & appearance" />
            <div className="space-y-5 p-5">
              <div className="grid gap-3 sm:grid-cols-3">{([["classic", "Classic", "Banner image on top, clean content below"], ["modern", "Modern", "Bold full-width gradient hero"], ["fest", "College fest", "Centered, high-energy poster-style hero"]] as const).map(([k, n, d]) => (
                <button key={k} type="button" onClick={() => update({ template: k })} className={cn("rounded-lg border p-3 text-left", cfg.template === k ? "border-indigo-600 ring-2 ring-indigo-200" : "border-slate-200 hover:border-slate-300")}>
                  <div className="mb-2 h-14 overflow-hidden rounded-md border border-slate-200">{k === "fest" ? <div className="grid h-full place-items-center" style={{ background: `radial-gradient(circle at 30% 20%, ${cfg.theme.accent}, ${cfg.theme.primary})` }}><div className="h-2 w-2/3 rounded-full bg-white/80" /></div> : k === "modern" ? <div className="h-full" style={{ background: `linear-gradient(135deg, ${cfg.theme.primary}, ${cfg.theme.accent})` }} /> : <><div className="h-8 bg-slate-200" /><div className="mt-1 h-2 w-1/2 rounded bg-slate-300 mx-2" /></>}</div>
                  <p className="font-medium">{n}</p><p className="text-xs text-slate-500">{d}</p></button>))}</div>
              <div className="grid gap-4 sm:grid-cols-4">
                <Field label="Primary color"><input type="color" aria-label="Primary color" className="h-10 w-full cursor-pointer rounded-lg border border-slate-300" value={cfg.theme.primary} onChange={(e) => update({ theme: { ...cfg.theme, primary: e.target.value } })} /></Field>
                <Field label="Accent color"><input type="color" aria-label="Accent color" className="h-10 w-full cursor-pointer rounded-lg border border-slate-300" value={cfg.theme.accent} onChange={(e) => update({ theme: { ...cfg.theme, accent: e.target.value } })} /></Field>
                <Field label="Font"><Select value={cfg.theme.font} onChange={(e) => update({ theme: { ...cfg.theme, font: e.target.value as PageConfig["theme"]["font"] } })}><option value="sans">Modern sans</option><option value="serif">Classic serif</option><option value="mono">Monospace</option></Select></Field>
                <Field label="Page mode"><Select value={cfg.theme.mode} onChange={(e) => update({ theme: { ...cfg.theme, mode: e.target.value as "light" | "dark" } })}><option value="light">Light</option><option value="dark">Dark</option></Select></Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
                <ColorOpt label="Background" value={cfg.theme.background} onChange={(v) => update({ theme: { ...cfg.theme, background: v } })} />
                <ColorOpt label="Text color" value={cfg.theme.text} onChange={(v) => update({ theme: { ...cfg.theme, text: v } })} />
                <ColorOpt label="Button color" value={cfg.theme.button} onChange={(v) => update({ theme: { ...cfg.theme, button: v } })} />
                <Field label="Button style"><Select value={cfg.theme.buttonStyle} onChange={(e) => update({ theme: { ...cfg.theme, buttonStyle: e.target.value as PageConfig["theme"]["buttonStyle"] } })}><option value="rounded">Rounded</option><option value="pill">Pill</option><option value="square">Square</option></Select></Field>
                <Field label="Corner radius"><Select value={cfg.theme.radius} onChange={(e) => update({ theme: { ...cfg.theme, radius: e.target.value as PageConfig["theme"]["radius"] } })}><option value="sm">Small</option><option value="md">Medium</option><option value="xl">Large</option></Select></Field>
              </div></div></Card>

          <Card><CardHeader title="Headline & highlights" description="Banner and logo are uploaded in the Details step." />
            <div className="space-y-4 p-5">
              <Field label="Page heading" hint="Defaults to the event name"><Input maxLength={160} value={cfg.heroHeading} onChange={(e) => update({ heroHeading: e.target.value })} /></Field>
              <Field label="Sub-heading"><Input maxLength={300} value={cfg.heroSubheading} onChange={(e) => update({ heroSubheading: e.target.value })} /></Field>
              <Field label="Highlights (one per line)" hint="Up to 12 short bullet points"><Textarea rows={4} value={cfg.highlights.join("\n")} onChange={(e) => update({ highlights: e.target.value.split("\n").slice(0, 12) })} onBlur={() => update({ highlights: cfg.highlights.map((h) => h.trim()).filter(Boolean) })} /></Field>
            </div></Card>

          <Card><CardHeader title="Sections" description="Add, remove and reorder the sections of your page." />
            <div className="space-y-3 p-5">
              {cfg.sections.length === 0 && <p className="text-sm text-slate-500">No sections yet. Add one below.</p>}
              {cfg.sections.map((s, i) => {
                const L = ITEM_LABELS[s.type];
                const isOpen = open === s.id;
                return (
                  <div key={s.id} className="rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1 p-2">
                      <button type="button" className="flex flex-1 items-center gap-2 px-2 py-1 text-left font-medium" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen}>
                        <ChevronDown className={cn("h-4 w-4 transition-transform", !isOpen && "-rotate-90")} />{s.title || SECTION_LABELS[s.type]}<span className="text-xs font-normal text-slate-400">{SECTION_LABELS[s.type]}</span>{s.visible === false && <span className="rounded bg-amber-50 px-1.5 text-xs font-normal text-amber-600">Hidden</span>}</button>
                      <Button type="button" size="sm" variant="ghost" aria-label={s.visible === false ? "Show section" : "Hide section"} title={s.visible === false ? "Show on page" : "Hide from page"} onClick={() => setSection(s.id, { visible: s.visible === false })}>{s.visible === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
                      <Button type="button" size="sm" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
                      <Button type="button" size="sm" variant="ghost" aria-label="Move down" disabled={i === cfg.sections.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
                      <Button type="button" size="sm" variant="ghost" aria-label="Remove section" className="text-red-600" onClick={() => update({ sections: cfg.sections.filter((x) => x.id !== s.id) })}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                    {isOpen && (
                      <div className="space-y-4 border-t border-slate-100 p-4">
                        <Field label="Section title"><Input value={s.title} onChange={(e) => setSection(s.id, { title: e.target.value })} /></Field>
                        {!L && <Field label="Content" hint={s.type === "about" ? "Leave empty to use the event description" : s.type === "venue" ? "Extra notes: parking, directions… (address comes from event details)" : "Extra text. Organizer name, email and phone are shown automatically."}><Textarea rows={5} value={s.body} onChange={(e) => setSection(s.id, { body: e.target.value })} /></Field>}
                        {L && <>
                          {s.items.map((it, k) => (
                            <div key={k} className="space-y-3 rounded-lg bg-slate-50 p-3">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <Field label={L.title}><Input value={it.title} onChange={(e) => setItem(s, k, { title: e.target.value })} /></Field>
                                {L.subtitle && <Field label={L.subtitle}><Input value={it.subtitle} onChange={(e) => setItem(s, k, { subtitle: e.target.value })} /></Field>}
                                {L.link && <Field label={L.link}><Input placeholder="https://" value={it.link} onChange={(e) => setItem(s, k, { link: e.target.value })} /></Field>}
                              </div>
                              {L.text && <Field label={L.text}><Textarea rows={2} value={it.text} onChange={(e) => setItem(s, k, { text: e.target.value })} /></Field>}
                              {L.image && <Field label={L.image}><ImageUpload shape="square" label="Upload" value={it.imageUrl} onChange={(u) => setItem(s, k, { imageUrl: u })} /></Field>}
                              <Button type="button" size="sm" variant="ghost" className="text-red-600" onClick={() => setSection(s.id, { items: s.items.filter((_, j) => j !== k) })}><Trash2 className="h-3.5 w-3.5" />Remove</Button>
                            </div>))}
                          <Button type="button" size="sm" variant="outline" onClick={() => setSection(s.id, { items: [...s.items, blank()] })}><Plus className="h-4 w-4" />{L.add}</Button></>}
                      </div>)}
                  </div>);
              })}
              <div className="flex flex-wrap gap-2 pt-2">{SECTION_TYPES.map((t: SectionType) => (
                <Button key={t} type="button" size="sm" variant="outline" onClick={() => { const n = newSection(t); update({ sections: [...cfg.sections, n] }); setOpen(n.id); }}><Plus className="h-3.5 w-3.5" />{SECTION_LABELS[t]}</Button>))}</div>
            </div></Card>
        </div></div>
      <div className={cn("min-w-0 xl:sticky xl:top-4 xl:self-start", tab === "edit" && "hidden xl:block")}><PreviewPane eventId={eventId} cfg={cfg} /></div>
      </div>
    </div>
  );
}
