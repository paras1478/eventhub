import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));

export function formatDateTime(d: Date | string, tz = "Asia/Kolkata") {
  return new Date(d).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: tz,
  });
}
export const formatPrice = (n: number) => (n > 0 ? `₹${n.toLocaleString("en-IN")}` : "Free");

export function formatDate(d: Date | string, tz = "Asia/Kolkata") {
  return new Date(d).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: tz });
}

export type Tone = "slate" | "green" | "amber" | "red" | "indigo";
export const statusTone = (s: string): Tone =>
  (({ PUBLISHED: "green", CONFIRMED: "green", ACTIVE: "green", DRAFT: "amber", CANCELLED: "red", TAKEN_DOWN: "red", SUSPENDED: "red" }) as Record<string, Tone>)[s] ?? "slate";

/** ISO string -> value for <input type="datetime-local"> in the browser's local zone. */
export function toLocalInput(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
