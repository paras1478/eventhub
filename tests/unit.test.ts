import { describe, expect, it } from "vitest";
import { validateAnswers, type FieldDef } from "@/lib/forms";
import { computeAvailability } from "@/lib/availability";
import { eventSchema, orgRegisterSchema } from "@/lib/validators";
import { slugify } from "@/lib/slug";
import { readPageConfig } from "@/lib/page-config";

const fields: FieldDef[] = [
  { key: "full_name", label: "Full name", type: "TEXT", required: true },
  { key: "email", label: "Email", type: "EMAIL", required: true },
  { key: "phone", label: "Phone", type: "PHONE", required: false },
  { key: "age", label: "Age", type: "NUMBER", required: false, validation: { min: 18, max: 60 } },
  { key: "year", label: "Year", type: "SELECT", required: true, options: ["1st", "2nd"] },
  { key: "interests", label: "Interests", type: "CHECKBOX", required: false, options: ["AI", "Web"] },
];

describe("validateAnswers", () => {
  it("accepts valid data and drops unknown keys", () => {
    const r = validateAnswers(fields, { full_name: "A B", email: "a@b.co", year: "1st", evil: "x" });
    expect(r.ok).toBe(true);
    expect(r.values).not.toHaveProperty("evil");
  });
  it("flags required, email, phone, number range, option and checkbox errors", () => {
    const r = validateAnswers(fields, { full_name: "", email: "nope", phone: "abc", age: "12", year: "9th", interests: ["Bad"] });
    expect(Object.keys(r.errors).sort()).toEqual(["age", "email", "full_name", "interests", "phone", "year"]);
  });
});

describe("computeAvailability", () => {
  const base = { status: "PUBLISHED", registrationClosed: false, registrationStartsAt: null, registrationEndsAt: new Date(Date.now() + 1e7), endAt: new Date(Date.now() + 2e7),
    maxRegistrations: null, tickets: [{ id: "t1", name: "General", description: null, quantity: 2 }, { id: "t2", name: "VIP", description: null, quantity: 1 }], counts: {} as Record<string, number> };
  it("is open with seats", () => expect(computeAvailability(base).open).toBe(true));
  it("closes when deadline passed", () => expect(computeAvailability({ ...base, registrationEndsAt: new Date(Date.now() - 1000) }).reason).toMatch(/deadline/));
  it("closes when sold out", () => expect(computeAvailability({ ...base, counts: { t1: 2, t2: 1 } }).reason).toMatch(/sold out/));
  it("respects overall max", () => { const a = computeAvailability({ ...base, maxRegistrations: 2, counts: { t1: 2 } }); expect(a.open).toBe(false); expect(a.tickets[1].soldOut).toBe(true); });
  it("closes when organizer closed it or unpublished", () => {
    expect(computeAvailability({ ...base, registrationClosed: true }).open).toBe(false);
    expect(computeAvailability({ ...base, status: "DRAFT" }).open).toBe(false);
  });
});

describe("validators", () => {
  it("rejects mismatched passwords / weak password / bad email", () => {
    const r = orgRegisterSchema.safeParse({ organizationName: "Org", contactPerson: "Me", email: "bad", phone: "1", password: "short", confirmPassword: "x" });
    expect(r.success).toBe(false);
  });
  it("rejects event end before start", () => {
    const r = eventSchema.safeParse({ title: "Test event", startAt: "2030-01-02T10:00:00Z", endAt: "2030-01-01T10:00:00Z", mode: "OFFLINE", organizerName: "Org", contactEmail: "a@b.co" });
    expect(r.success).toBe(false);
  });
  it("slugifies", () => expect(slugify("TechFest 2027 — Édition!")).toBe("techfest-2027-edition"));
  it("falls back to default page config for empty data", () => expect(readPageConfig({}).sections.length).toBeGreaterThan(0));
});
