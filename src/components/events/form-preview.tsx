import { FIELD_TYPE_LABELS, type FieldDef } from "@/lib/forms";
export function FormPreview({ fields }: { fields: FieldDef[] }) {
  return (
    <div className="space-y-3">{fields.map((f) => (
      <div key={f.key}><p className="mb-1 text-sm font-medium text-slate-700">{f.label}{f.required && <span className="text-red-500"> *</span>}</p>{f.helpText && <p className="-mt-0.5 mb-1 text-xs text-slate-500">{f.helpText}</p>}
        {f.type === "TEXTAREA" ? <div className="h-16 rounded-lg border border-slate-200 bg-slate-50" />
          : f.type === "RADIO" || f.type === "CHECKBOX" ? <div className="space-y-1">{(f.options ?? []).map((o) => <div key={o} className="flex items-center gap-2 text-sm text-slate-600"><span className={`h-4 w-4 border border-slate-300 ${f.type === "RADIO" ? "rounded-full" : "rounded"}`} />{o}</div>)}</div>
          : <div className="flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-400">{f.type === "SELECT" ? "Select…" : FIELD_TYPE_LABELS[f.type]}</div>}
      </div>))}</div>
  );
}
