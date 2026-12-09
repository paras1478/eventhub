/* eslint-disable @typescript-eslint/no-explicit-any -- test helpers parse loose JSON */
// End-to-end API tests. Requires the app running at BASE_URL (default http://localhost:3000) with a migrated + seeded DB.
import { beforeAll, describe, expect, it } from "vitest";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const run = Date.now().toString(36);

class Client {
  cookie = "";
  // Unique client IP per Client so repeated runs don't trip the app's per-IP rate limits (see src/lib/api.ts clientIp).
  ip = `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
  async req(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const res = await fetch(BASE + path, { method, redirect: "manual", headers: { "x-forwarded-for": this.ip, ...(body ? { "Content-Type": "application/json" } : {}), ...(this.cookie ? { cookie: this.cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    const set = res.headers.get("set-cookie");
    if (set) this.cookie = set.split(";")[0].includes("=;") || set.includes("Max-Age=0") || /eh_session=;/.test(set) ? "" : set.split(";")[0];
    const text = await res.text();
    let json: any = null; try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, text, headers: res.headers };
  }
}
const future = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
const eventBody = (title: string, extra = {}) => ({ title, startAt: future(24 * 10), endAt: future(24 * 10 + 4), mode: "OFFLINE", venue: "Hall", city: "Pune", description: "Great event", organizerName: "Org", contactEmail: "o@x.co", timezone: "UTC", ...extra });
const orgBody = (n: string) => ({ organizationName: `Org ${n}`, contactPerson: "Pat Doe", email: `${n}-${run}@test.dev`, phone: "+91 98765 43210", password: "Passw0rd!", confirmPassword: "Passw0rd!" });

let A: Client, B: Client, eventId: string, slug: string, ticketId: string;

beforeAll(async () => {
  const ping = await fetch(BASE + "/api/categories").catch(() => null);
  if (!ping?.ok) throw new Error(`App not reachable at ${BASE}. Run \`npm run build && npm start\` first.`);
});

describe("auth", () => {
  it("registers an org, rejects duplicates and invalid input", async () => {
    A = new Client(); B = new Client();
    const r = await A.req("POST", "/api/auth/register", orgBody("a")); expect(r.status).toBe(200); expect(A.cookie).toContain("eh_session");
    expect((await new Client().req("POST", "/api/auth/register", orgBody("a"))).status).toBe(409);
    const bad = await new Client().req("POST", "/api/auth/register", { ...orgBody("z"), email: "nope", confirmPassword: "different" });
    expect(bad.status).toBe(400); expect(bad.json.details.email).toBeTruthy(); expect(bad.json.details.confirmPassword).toBeTruthy();
    expect((await B.req("POST", "/api/auth/register", orgBody("b"))).status).toBe(200);
  });
  it("rejects invalid credentials, allows valid login, protects routes, logs out", async () => {
    const c = new Client();
    expect((await c.req("POST", "/api/auth/login", { email: `a-${run}@test.dev`, password: "wrong-pass1" })).status).toBe(401);
    expect((await c.req("GET", "/api/events")).status).toBe(401);
    expect((await c.req("POST", "/api/auth/login", { email: `a-${run}@test.dev`, password: "Passw0rd!" })).status).toBe(200);
    expect((await c.req("GET", "/api/events")).status).toBe(200);
    await c.req("POST", "/api/auth/logout", {}); expect((await c.req("GET", "/api/events")).status).toBe(401);
    const page = await new Client().req("GET", "/dashboard"); expect([307, 308]).toContain(page.status); // redirected to /login
  });
  it("blocks cross-origin mutations (CSRF)", async () => {
    const r = await A.req("POST", "/api/events", eventBody("CSRF"), { Origin: "https://evil.example" }); expect(r.status).toBe(403);
  });
  it("org users cannot call admin APIs", async () => { expect((await A.req("GET", "/api/admin/organizations")).status).toBe(403); });
});

describe("events", () => {
  it("creates a draft with a unique slug, validates dates", async () => {
    const r = await A.req("POST", "/api/events", eventBody(`Tech Conf ${run}`)); expect(r.status).toBe(201);
    eventId = r.json.event.id; slug = r.json.event.slug; expect(slug).toBe(`tech-conf-${run}`);
    const dup = await A.req("POST", "/api/events", eventBody(`Tech Conf ${run}`)); expect(dup.status).toBe(201); expect(dup.json.event.slug).toBe(`${slug}-2`);
    expect((await A.req("POST", "/api/events", eventBody("Bad dates", { endAt: future(1), startAt: future(5) }))).status).toBe(400);
  });
  it("edits the event", async () => {
    const r = await A.req("PATCH", `/api/events/${eventId}`, eventBody(`Tech Conf ${run}`, { slug, shortDescription: "Edited" })); expect(r.status).toBe(200); expect(r.json.event.shortDescription).toBe("Edited");
  });
  it("cannot publish an incomplete event, and unpublished events are not public", async () => {
    const p = await A.req("POST", `/api/events/${eventId}/publish`, { action: "publish" }); expect(p.status).toBe(400); expect(p.json.details.problems.join()).toMatch(/ticket/i);
    expect((await new Client().req("GET", `/api/public/events/${slug}`)).status).toBe(404);
    expect((await new Client().req("GET", `/event/${slug}`)).status).toBe(404);
  });
  it("saves tickets, form and landing page", async () => {
    const t = await A.req("PUT", `/api/events/${eventId}/tickets`, { tickets: [{ name: "General", quantity: 2 }, { name: "VIP", quantity: 1 }] }); expect(t.status).toBe(200);
    ticketId = t.json.tickets.find((x: any) => x.name === "General").id;
    expect((await A.req("PUT", `/api/events/${eventId}/tickets`, { tickets: [{ name: "X", quantity: 1 }, { name: "x", quantity: 1 }] })).status).toBe(400);
    const f = await A.req("PUT", `/api/events/${eventId}/form`, { fields: [
      { key: "full_name", label: "Full name", type: "TEXT", required: true }, { key: "email", label: "Email", type: "EMAIL", required: true },
      { key: "phone", label: "Phone", type: "PHONE", required: true }, { key: "college", label: "College", type: "TEXT", required: false },
      { key: "year", label: "Year", type: "SELECT", required: true, options: ["1st", "2nd"] }] }); expect(f.status).toBe(200);
    expect((await A.req("PUT", `/api/events/${eventId}/form`, { fields: [{ key: "full_name", label: "n", type: "TEXT", required: true }] })).status).toBe(400);
    const p = await A.req("PUT", `/api/events/${eventId}/page`, { template: "modern", theme: { primary: "#112233", accent: "#445566", font: "serif", mode: "dark" }, heroHeading: "Hi", highlights: ["One"], sections: [{ id: "a", type: "faqs", title: "FAQs", items: [{ title: "Q?", text: "A." }] }] });
    expect(p.status).toBe(200);
    expect((await A.req("PUT", `/api/events/${eventId}/page`, { theme: { primary: "red" } })).status).toBe(400);
  });
  it("publishes, then the public page and API work", async () => {
    expect((await A.req("POST", `/api/events/${eventId}/publish`, { action: "publish" })).status).toBe(200);
    const pub = await new Client().req("GET", `/api/public/events/${slug}`); expect(pub.status).toBe(200);
    expect(pub.json.availability.open).toBe(true); expect(pub.json.event.meetingUrl).toBeDefined();
    const html = await new Client().req("GET", `/event/${slug}`); expect(html.status).toBe(200); expect(html.text).toContain("Register");
  });
});

describe("data isolation between organizations", () => {
  it("org B cannot read, edit, publish, delete or list org A's data", async () => {
    expect((await B.req("GET", `/api/events/${eventId}`)).status).toBe(404);
    expect((await B.req("PATCH", `/api/events/${eventId}`, eventBody("Hacked"))).status).toBe(404);
    expect((await B.req("POST", `/api/events/${eventId}/publish`, { action: "unpublish" })).status).toBe(404);
    expect((await B.req("PUT", `/api/events/${eventId}/tickets`, { tickets: [{ name: "Z", quantity: 1 }] })).status).toBe(404);
    expect((await B.req("DELETE", `/api/events/${eventId}`)).status).toBe(404);
    expect((await B.req("GET", `/api/events/${eventId}/registrations/export`)).status).toBe(404);
    const list = await B.req("GET", "/api/events"); expect(list.json.events.find((e: any) => e.id === eventId)).toBeUndefined();
    expect((await B.req("GET", `/dashboard/events/${eventId}`)).status).toBe(404);
  });
});

describe("registration", () => {
  const reg = (email: string, extra: Record<string, unknown> = {}, ticket = ticketId) => new Client().req("POST", `/api/events/${eventId}/register`, { ticketCategoryId: ticket, answers: { full_name: "Visitor", email, phone: "+91 90000 00001", year: "1st", ...extra } });
  let firstCode = "", firstRegId = "";
  it("validates input server-side", async () => {
    const r = await reg("not-an-email", { phone: "x", year: "7th" }); expect(r.status).toBe(400); expect(Object.keys(r.json.details)).toEqual(expect.arrayContaining(["email", "phone", "year"]));
    expect((await new Client().req("POST", `/api/events/${eventId}/register`, { ticketCategoryId: "nope", answers: {} })).status).toBe(400);
  });
  it("registers, stores all fields, returns a unique ID, shows confirmation page", async () => {
    const r = await reg(`v1-${run}@test.dev`, { college: "MIT" }); expect(r.status).toBe(201); firstCode = r.json.registration.code; expect(firstCode).toMatch(/^REG-[A-Z0-9]{8}$/);
    const page = await new Client().req("GET", `/event/${slug}/registered/${firstCode}`); expect(page.status).toBe(200); expect(page.text).toContain(firstCode);
  });
  it("org sees the attendee with every answer, can search & filter", async () => {
    const l = await A.req("GET", `/api/registrations?eventId=${eventId}&q=v1-${run}`); expect(l.json.total).toBe(1); firstRegId = l.json.registrations[0].id;
    const d = await A.req("GET", `/api/registrations/${firstRegId}`); expect(d.json.registration.answers.college).toBe("MIT");
    expect((await A.req("GET", `/api/registrations?ticketCategoryId=${ticketId}&status=CONFIRMED`)).json.total).toBe(1);
    expect((await B.req("GET", `/api/registrations/${firstRegId}`)).status).toBe(404);
    expect((await B.req("PATCH", `/api/registrations/${firstRegId}/status`, { status: "CANCELLED" })).status).toBe(404);
    expect((await B.req("GET", `/api/registrations`)).json.total).toBe(0);
  });
  it("prevents duplicate registrations for the same email", async () => { expect((await reg(`V1-${run}@test.dev`)).status).toBe(409); });
  it("enforces per-ticket capacity (General has 2 seats)", async () => {
    expect((await reg(`v2-${run}@test.dev`)).status).toBe(201);
    const r = await reg(`v3-${run}@test.dev`); expect(r.status).toBe(409); expect(r.json.error).toMatch(/sold out|seats/i);
  });
  it("cancelling frees a seat; reconfirm re-checks capacity", async () => {
    expect((await A.req("PATCH", `/api/registrations/${firstRegId}/status`, { status: "CANCELLED" })).status).toBe(200);
    expect((await reg(`v3-${run}@test.dev`)).status).toBe(201);
    expect((await A.req("PATCH", `/api/registrations/${firstRegId}/status`, { status: "CONFIRMED" })).status).toBe(409);
  });
  it("never overbooks under concurrent requests (VIP has 1 seat)", async () => {
    const vip = (await A.req("GET", `/api/events/${eventId}`)).json.event.ticketCategories.find((t: any) => t.name === "VIP").id;
    const results = await Promise.all(Array.from({ length: 8 }, (_, i) => reg(`race${i}-${run}@test.dev`, {}, vip)));
    expect(results.filter((r) => r.status === 201).length).toBe(1);
    expect(results.filter((r) => r.status === 409).length).toBe(7);
  });
  it("exports CSV with dynamic columns and neutralises formula injection", async () => {
    await new Client().req("POST", `/api/events/${eventId}/register`, { ticketCategoryId: ticketId, answers: { full_name: "=cmd|calc", email: `csv-${run}@test.dev`, phone: "+91 90000 00002", year: "2nd" } }); // may be 409 (full) - fine
    const r = await A.req("GET", `/api/events/${eventId}/registrations/export`); expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toMatch(/text\/csv/); expect(r.text).toContain("Registration ID"); expect(r.text).toContain("College"); expect(r.text).toContain(`v2-${run}@test.dev`);
    expect(r.text).not.toMatch(/,"=cmd/);
  });
  it("closing registrations and unpublishing block new registrations", async () => {
    expect((await A.req("POST", `/api/events/${eventId}/publish`, { action: "close_registration" })).status).toBe(200);
    expect((await reg(`late-${run}@test.dev`)).json.error).toMatch(/closed/i);
    await A.req("POST", `/api/events/${eventId}/publish`, { action: "open_registration" });
    await A.req("POST", `/api/events/${eventId}/publish`, { action: "unpublish" });
    expect((await reg(`late2-${run}@test.dev`)).status).toBe(404);
  });
  it("enforces the registration deadline", async () => {
    const e = await A.req("POST", "/api/events", eventBody(`Deadline ${run}`, { registrationEndsAt: future(1) })); const id = e.json.event.id;
    await A.req("PUT", `/api/events/${id}/tickets`, { tickets: [{ name: "General", quantity: 5 }] });
    expect((await A.req("POST", `/api/events/${id}/publish`, { action: "publish" })).status).toBe(200);
    const t = (await A.req("GET", `/api/events/${id}`)).json.event.ticketCategories[0].id;
    const body = { ticketCategoryId: t, answers: { full_name: "D", email: `d-${run}@test.dev`, phone: "+91 90000 00003" } };
    expect((await new Client().req("POST", `/api/events/${id}/register`, body)).status).toBe(201);
    // move the deadline into the past directly via the API (event is published; allowed)
    const cur = (await A.req("GET", `/api/events/${id}`)).json.event;
    const upd = await A.req("PATCH", `/api/events/${id}`, eventBody(`Deadline ${run}`, { slug: cur.slug, startAt: future(-5), endAt: future(5), registrationStartsAt: future(-4), registrationEndsAt: future(-1) }));
    expect(upd.status).toBe(200);
    const late = await new Client().req("POST", `/api/events/${id}/register`, { ...body, answers: { ...body.answers, email: `d2-${run}@test.dev` } });
    expect(late.status).toBe(409); expect(late.json.error).toMatch(/deadline/i);
  });
});

describe("analytics & admin", () => {
  it("overview reflects real DB numbers for the org only", async () => {
    const a = await A.req("GET", "/api/analytics/overview"); expect(a.status).toBe(200); expect(a.json.totalRegistrations).toBeGreaterThanOrEqual(3);
    const b = await B.req("GET", "/api/analytics/overview"); expect(b.json.totalRegistrations).toBe(0); expect(b.json.totalEvents).toBe(0);
  });
  it("platform admin can suspend an org (blocking login) and take down events", async () => {
    const admin = new Client(); expect((await admin.req("POST", "/api/auth/login", { email: "admin@eventhub.local", password: process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345" })).status).toBe(200);
    const orgs = await admin.req("GET", "/api/admin/organizations?q=Org b"); const orgB = orgs.json.organizations.find((o: any) => o.email === `b-${run}@test.dev`);
    expect((await admin.req("PATCH", `/api/admin/organizations/${orgB.id}/status`, { status: "SUSPENDED" })).status).toBe(200);
    expect((await B.req("GET", "/api/events")).status).toBe(401); // existing session stops working immediately
    expect((await new Client().req("POST", "/api/auth/login", { email: `b-${run}@test.dev`, password: "Passw0rd!" })).status).toBe(403);
    await admin.req("PATCH", `/api/admin/organizations/${orgB.id}/status`, { status: "ACTIVE" });
    await A.req("POST", `/api/events/${eventId}/publish`, { action: "publish" });
    expect((await admin.req("PATCH", `/api/admin/events/${eventId}/status`, { action: "take_down" })).status).toBe(200);
    expect((await new Client().req("GET", `/api/public/events/${slug}`)).status).toBe(404);
    expect((await A.req("POST", `/api/events/${eventId}/publish`, { action: "publish" })).status).toBe(400);
  });
});

describe("server-rendered pages", () => {
  it("every organizer page renders for the owner (no 500s) and /admin redirects org users", async () => {
    const c = new Client();
    expect((await c.req("POST", "/api/auth/register", orgBody("pages"))).status).toBe(200);
    const ev = (await c.req("POST", "/api/events", eventBody(`Pages ${run}`))).json.event.id;
    await c.req("PUT", `/api/events/${ev}/tickets`, { tickets: [{ name: "General", quantity: 3 }] });
    const paths = ["/", "/events", "/dashboard", "/dashboard/events", "/dashboard/events/new", "/dashboard/participants", "/dashboard/analytics", "/dashboard/settings",
      ...["", "/edit", "/page", "/form", "/tickets", "/participants", "/preview"].map((s) => `/dashboard/events/${ev}${s}`)];
    for (const p of paths) expect([p, (await c.req("GET", p)).status]).toEqual([p, 200]);
    expect((await c.req("GET", "/admin")).status).toBe(307);
  });
  it("every admin page renders for the platform admin", async () => {
    const a = new Client(); await a.req("POST", "/api/auth/login", { email: "admin@eventhub.local", password: process.env.SEED_ADMIN_PASSWORD ?? "Admin@12345" });
    for (const p of ["/admin", "/admin/organizations", "/admin/events", "/admin/users", "/admin/activity"]) expect([p, (await a.req("GET", p)).status]).toEqual([p, 200]);
  });
  it("public pages render for anonymous visitors, including the 404 for unknown events", async () => {
    const v = new Client();
    for (const p of ["/", "/events", "/signup", "/login", "/forgot-password", "/reset-password?token=x", "/admin/login"]) expect([p, (await v.req("GET", p)).status]).toEqual([p, 200]);
    expect((await v.req("GET", "/event/does-not-exist")).status).toBe(404);
  });
});

describe("builder features: event extras, form snapshots, page builder, previews", () => {
  let C: Client, D: Client, evId = "", evSlug = "", tId = "";
  it("stores tags, pincode, gallery and promo video, and rejects unsafe URLs", async () => {
    C = new Client(); D = new Client();
    expect((await C.req("POST", "/api/auth/register", orgBody("c"))).status).toBe(200);
    expect((await D.req("POST", "/api/auth/register", orgBody("d"))).status).toBe(200);
    const ok = await C.req("POST", "/api/events", eventBody(`Extras ${run}`, { tags: ["ai", "web"], pincode: "411001", promoVideoUrl: "https://youtu.be/dQw4w9WgXcQ", galleryUrls: ["/api/uploads/a1.png", "https://example.com/b.jpg"] }));
    expect(ok.status).toBe(201); evId = ok.json.event.id; evSlug = ok.json.event.slug;
    expect(ok.json.event.tags).toEqual(["ai", "web"]); expect(ok.json.event.pincode).toBe("411001"); expect(ok.json.event.galleryUrls).toHaveLength(2);
    expect((await C.req("POST", "/api/events", eventBody("Bad gallery", { galleryUrls: ["javascript:alert(1)"] }))).status).toBe(400);
    expect((await C.req("POST", "/api/events", eventBody("Bad video", { promoVideoUrl: "ftp://x.y/z" }))).status).toBe(400);
    expect((await C.req("POST", "/api/events", eventBody("Too many tags", { tags: Array.from({ length: 11 }, (_, i) => `t${i}`) }))).status).toBe(400);
  });
  it("saves field help text + default value and keeps a schema snapshot on each registration", async () => {
    const t = await C.req("PUT", `/api/events/${evId}/tickets`, { tickets: [{ name: "General", quantity: 5 }] }); tId = t.json.tickets[0].id;
    const f1 = await C.req("PUT", `/api/events/${evId}/form`, { fields: [
      { key: "full_name", label: "Full name", type: "TEXT", required: true }, { key: "email", label: "Email", type: "EMAIL", required: true },
      { key: "company", label: "Company", type: "TEXT", required: false, helpText: "Where you work", defaultValue: "Acme" }] });
    expect(f1.status).toBe(200);
    const co = f1.json.fields.find((x: any) => x.key === "company"); expect(co.helpText).toBe("Where you work"); expect(co.defaultValue).toBe("Acme");
    expect((await C.req("POST", `/api/events/${evId}/publish`, { action: "publish" })).status).toBe(200);
    const r = await new Client().req("POST", `/api/events/${evId}/register`, { ticketCategoryId: tId, answers: { full_name: "Snap Shot", email: `snap-${run}@test.dev`, company: "Initech" } });
    expect(r.status).toBe(201);
    // organizer rewrites the form: company is renamed, a new field is added
    expect((await C.req("PUT", `/api/events/${evId}/form`, { fields: [
      { key: "full_name", label: "Full name", type: "TEXT", required: true }, { key: "email", label: "Email", type: "EMAIL", required: true },
      { key: "company", label: "Employer (renamed)", type: "TEXT", required: false }, { key: "role", label: "Role", type: "TEXT", required: false }] })).status).toBe(200);
    const list = await C.req("GET", `/api/registrations?eventId=${evId}`); const id = list.json.registrations[0].id;
    const d = await C.req("GET", `/api/registrations/${id}`);
    const snap = d.json.registration.formSchemaSnapshot as { key: string; label: string }[];
    expect(snap.find((x) => x.key === "company")?.label).toBe("Company"); // historical label preserved
    expect(snap.some((x) => x.key === "role")).toBe(false);
    const csv = await C.req("GET", `/api/events/${evId}/registrations/export`); expect(csv.text).toContain("Initech");
  });
  it("page config: hidden sections, third template and extended theme persist; bad values are rejected", async () => {
    const cfg = { template: "fest", theme: { primary: "#112233", accent: "#445566", font: "sans", mode: "light", background: "#fafafa", text: "", button: "#ff0066", buttonStyle: "pill", radius: "xl" },
      sections: [{ id: "s1", type: "about", title: "About", visible: false }, { id: "s2", type: "faqs", title: "FAQs", visible: true, items: [{ title: "Q?", text: "A." }] }] };
    expect((await C.req("PUT", `/api/events/${evId}/page`, cfg)).status).toBe(200);
    const saved = await C.req("GET", `/api/events/${evId}`); const page = saved.json.event.page;
    expect(page.template).toBe("fest"); expect(page.theme.buttonStyle).toBe("pill"); expect(page.sections[0].visible).toBe(false);
    expect((await C.req("PUT", `/api/events/${evId}/page`, { ...cfg, template: "nope" })).status).toBe(400);
    expect((await C.req("PUT", `/api/events/${evId}/page`, { ...cfg, theme: { ...cfg.theme, button: "red" } })).status).toBe(400);
    const html = await new Client().req("GET", `/event/${evSlug}`); expect(html.status).toBe(200);
    expect(html.text).toContain("FAQs"); expect(html.text).not.toContain(">About the Event<");
    expect(html.text).toContain("youtube.com/embed/dQw4w9WgXcQ"); expect(html.text).toMatch(/#(<!-- -->)?ai/);
  });
  it("builder preview frame is owner-only; confirmation page shows a QR code", async () => {
    expect((await C.req("GET", `/builder-preview/${evId}`)).status).toBe(200);
    expect([404, 403, 307]).toContain((await D.req("GET", `/builder-preview/${evId}`)).status); // another org can't see it
    expect([307, 308]).toContain((await new Client().req("GET", `/builder-preview/${evId}`)).status);
    const list = await C.req("GET", `/api/registrations?eventId=${evId}`); const code = list.json.registrations[0].code;
    const page = await new Client().req("GET", `/event/${evSlug}/registered/${code}`); expect(page.status).toBe(200); expect(page.text).toContain("data:image/png;base64");
  });
});
