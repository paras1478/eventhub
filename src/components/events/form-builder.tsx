"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Lock, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, CardHeader, Field, Input, Select, Badge, Alert } from "@/components/ui";
import { api, ApiClientError } from "@/lib/client-api";
import { FIELD_PRESETS, FIELD_TYPES, FIELD_TYPE_LABELS, fieldKeyFromLabel, hasOptions, type FieldDef, type FieldTypeName } from "@/lib/forms";
import { FormPreview } from "@/components/events/form-preview";

export function FormBuilder({ eventId, initial }: { eventId: string; initial: FieldDef[] }) {
  const router = useRouter();
  const [fields, setFields] = useState<FieldDef[]>(initial);
  const [saving, setSaving] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState("");

  const patch = (i: number, p: Partial<FieldDef>) => setFields((f) => f.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const move = (i: number, d: -1 | 1) => setFields((f) => { const n = [...f]; const j = i + d; if (j < 2 || j >= n.length) return f; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const add = (label: string, type: FieldTypeName, options?: string[]) => {
    if (!label.trim()) return;
    setFields((f) => [...f, { key: fieldKeyFromLabel(label, new Set(f.map((x) => x.key))), label: label.trim(), type, required: false, options: options ?? (hasOptions(type) ? ["Option 1", "Option 2"] : null) }]);
  };
  const usedLabels = new Set(fields.map((f) => f.label.toLowerCase()));

  async function save() {
    setSaving(true); setErrs({});
    try {
      await api(`/api/events/${eventId}/form`, { method: "PUT", body: { fields } });
      toast.success("Registration form saved"); router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
      if (e instanceof ApiClientError && e.details) setErrs(e.details as Record<string, string>);
    } finally { setSaving(false); }
  }
  const fieldErr = (i: number, name: string) => errs[`fields.${i}.${name}`];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <Card><CardHeader title="Form fields" description="Name and email are always collected. Reorder with the arrows." />
          <div className="space-y-3 p-5">
            {errs.fields && <Alert>{errs.fields}</Alert>}
            {fields.map((f, i) => (
              <div key={f.key} className="rounded-lg border border-slate-200 p-3">
                <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
                  <Field label="Label" error={fieldErr(i, "label")}><Input value={f.label} onChange={(e) => patch(i, { label: e.target.value })} /></Field>
                  <Field label="Type"><Select value={f.type} disabled={f.locked} onChange={(e) => patch(i, { type: e.target.value as FieldTypeName, options: hasOptions(e.target.value as FieldTypeName) ? f.options?.length ? f.options : ["Option 1", "Option 2"] : null })}>
                    {FIELD_TYPES.map((t) => <option key={t} value={t}>{FIELD_TYPE_LABELS[t]}</option>)}</Select></Field>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Field label="Placeholder"><Input value={f.placeholder ?? ""} onChange={(e) => patch(i, { placeholder: e.target.value })} /></Field>
                  <Field label="Help text"><Input value={f.helpText ?? ""} onChange={(e) => patch(i, { helpText: e.target.value })} /></Field>
                  <Field label="Default value"><Input value={f.defaultValue ?? ""} onChange={(e) => patch(i, { defaultValue: e.target.value })} /></Field>
                </div>
                {hasOptions(f.type) && (
                  <Field className="mt-3" label="Options (one per line)" error={fieldErr(i, "options")}>
                    <textarea rows={3} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                      defaultValue={(f.options ?? []).join("\n")} onBlur={(e) => patch(i, { options: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })} /></Field>)}
                {(f.type === "TEXT" || f.type === "TEXTAREA") && !f.locked && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Field label="Min length"><Input type="number" min={0} value={f.validation?.minLength ?? ""} onChange={(e) => patch(i, { validation: { ...f.validation, minLength: e.target.value === "" ? undefined : Number(e.target.value) } })} /></Field>
                    <Field label="Max length"><Input type="number" min={1} value={f.validation?.maxLength ?? ""} onChange={(e) => patch(i, { validation: { ...f.validation, maxLength: e.target.value === "" ? undefined : Number(e.target.value) } })} /></Field></div>)}
                {f.type === "NUMBER" && (
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <Field label="Min value"><Input type="number" value={f.validation?.min ?? ""} onChange={(e) => patch(i, { validation: { ...f.validation, min: e.target.value === "" ? undefined : Number(e.target.value) } })} /></Field>
                    <Field label="Max value"><Input type="number" value={f.validation?.max ?? ""} onChange={(e) => patch(i, { validation: { ...f.validation, max: e.target.value === "" ? undefined : Number(e.target.value) } })} /></Field></div>)}
                <div className="mt-3 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={f.required} disabled={f.locked} onChange={(e) => patch(i, { required: e.target.checked })} />Required</label>
                  <div className="flex items-center gap-1">
                    {f.locked ? <Badge tone="indigo"><Lock className="mr-1 h-3 w-3" />Always collected</Badge> : <>
                      <Button type="button" size="sm" variant="ghost" aria-label="Move up" disabled={i <= 2} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
                      <Button type="button" size="sm" variant="ghost" aria-label="Move down" disabled={i === fields.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
                      <Button type="button" size="sm" variant="ghost" aria-label="Remove field" className="text-red-600" onClick={() => setFields((x) => x.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button></>}
                  </div>
                </div>
              </div>))}
          </div></Card>
        <Card><CardHeader title="Add a field" />
          <div className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">{FIELD_PRESETS.filter((p) => !usedLabels.has(p.label.toLowerCase())).map((p) => (
              <Button key={p.label} type="button" size="sm" variant="outline" onClick={() => add(p.label, p.type, p.options)}><Plus className="h-3.5 w-3.5" />{p.label}</Button>))}</div>
            <div className="flex gap-2"><Input placeholder="Custom field label…" value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(custom, "TEXT"); setCustom(""); } }} />
              <Button type="button" variant="secondary" onClick={() => { add(custom, "TEXT"); setCustom(""); }}>Add</Button></div>
          </div></Card>
        <div className="flex justify-end"><Button size="lg" loading={saving} onClick={save}>Save form</Button></div>
      </div>
      <div className="lg:sticky lg:top-6 lg:self-start"><Card><CardHeader title="Live preview" description="What visitors will fill in" /><div className="p-5"><FormPreview fields={fields} /></div></Card></div>
    </div>
  );
}
