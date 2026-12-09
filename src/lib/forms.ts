// Shared (client + server) dynamic form helpers. No server-only imports here.
export const FIELD_TYPES = [
  "TEXT", "TEXTAREA", "EMAIL", "PHONE", "NUMBER", "SELECT", "RADIO", "CHECKBOX", "DATE",
] as const;
export type FieldTypeName = (typeof FIELD_TYPES)[number];

export const FIELD_TYPE_LABELS: Record<FieldTypeName, string> = {
  TEXT: "Short text", TEXTAREA: "Long text", EMAIL: "Email", PHONE: "Phone", NUMBER: "Number",
  SELECT: "Dropdown", RADIO: "Radio buttons", CHECKBOX: "Checkboxes", DATE: "Date",
};

export type FieldDef = {
  key: string;
  label: string;
  type: FieldTypeName;
  required: boolean;
  placeholder?: string | null;
  options?: string[] | null;
  validation?: { minLength?: number; maxLength?: number; min?: number; max?: number } | null;
  locked?: boolean;
  helpText?: string | null;
  defaultValue?: string | null;
};

export const hasOptions = (t: FieldTypeName) => t === "SELECT" || t === "RADIO" || t === "CHECKBOX";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[\d\s()\-]{7,20}$/;
export const isEmail = (s: string) => EMAIL_RE.test(s) && s.length <= 254;
export const isPhone = (s: string) => PHONE_RE.test(s) && s.replace(/\D/g, "").length >= 7;

/** Quick-add presets for common fields (builder UI). */
export const FIELD_PRESETS: { label: string; type: FieldTypeName; options?: string[] }[] = [
  { label: "Phone number", type: "PHONE" },
  { label: "College / University", type: "TEXT" },
  { label: "Course / Branch", type: "TEXT" },
  { label: "Year of study", type: "SELECT", options: ["1st year", "2nd year", "3rd year", "4th year", "Other"] },
  { label: "Company", type: "TEXT" },
  { label: "Designation", type: "TEXT" },
  { label: "Age", type: "NUMBER" },
  { label: "Gender", type: "RADIO", options: ["Male", "Female", "Other", "Prefer not to say"] },
  { label: "Address", type: "TEXTAREA" },
];

export function fieldKeyFromLabel(label: string, taken: Set<string>) {
  const base = label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) || "field";
  let k = base, i = 2;
  while (taken.has(k)) k = `${base}_${i++}`;
  return k;
}

export type AnswerValue = string | string[];

/** Validates + normalises submitted answers against the field definitions. Returns only known keys. */
export function validateAnswers(fields: FieldDef[], input: Record<string, unknown>) {
  const values: Record<string, AnswerValue> = {};
  const errors: Record<string, string> = {};

  for (const f of fields) {
    const raw = input[f.key];
    const err = (m: string) => (errors[f.key] ??= m);

    if (f.type === "CHECKBOX") {
      const arr = Array.isArray(raw) ? raw.map(String) : [];
      if (arr.some((v) => !f.options?.includes(v))) { err("Invalid selection"); continue; }
      if (f.required && arr.length === 0) { err(`${f.label} is required`); continue; }
      values[f.key] = arr;
      continue;
    }

    const s = typeof raw === "string" ? raw.trim() : typeof raw === "number" ? String(raw) : "";
    if (!s) {
      if (f.required) err(`${f.label} is required`);
      else values[f.key] = "";
      continue;
    }
    if (s.length > 5000) { err("Too long"); continue; }

    switch (f.type) {
      case "EMAIL": if (!isEmail(s)) err("Enter a valid email address"); break;
      case "PHONE": if (!isPhone(s)) err("Enter a valid phone number"); break;
      case "NUMBER": {
        const n = Number(s);
        if (!Number.isFinite(n)) err("Enter a valid number");
        else if (f.validation?.min != null && n < f.validation.min) err(`Must be at least ${f.validation.min}`);
        else if (f.validation?.max != null && n > f.validation.max) err(`Must be at most ${f.validation.max}`);
        break;
      }
      case "DATE": if (Number.isNaN(Date.parse(s))) err("Enter a valid date"); break;
      case "SELECT":
      case "RADIO": if (!f.options?.includes(s)) err("Invalid selection"); break;
      default: {
        const v = f.validation;
        if (v?.minLength != null && s.length < v.minLength) err(`At least ${v.minLength} characters`);
        else if (v?.maxLength != null && s.length > v.maxLength) err(`At most ${v.maxLength} characters`);
      }
    }
    if (!errors[f.key]) values[f.key] = s;
  }
  return { values, errors, ok: Object.keys(errors).length === 0 };
}
