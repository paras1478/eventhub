# EventHub — Event Management & Registration Platform

Organizations sign up, build an event landing page (no code), design a custom registration form, define ticket
categories with seat limits, publish a public link, and manage participants from a dashboard. All registrations are free.

## Tech stack (and why)

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 16 (App Router) + TypeScript** | One codebase for UI + REST API routes; server components for the guarded dashboards and SEO-friendly public pages |
| UI | **Tailwind CSS v4**, Lucide icons, hand-built primitives (`src/components/ui`) | Small, consistent design system without heavy dependencies. *shadcn/ui was not used.* |
| Forms | **React Hook Form + Zod** | The same Zod schemas validate on the client and on the server |
| Data fetching | **TanStack Query** | Caching/loading/error states for lists |
| Database | **PostgreSQL + Prisma** | The data is strongly relational (org → events → tickets/fields → registrations). Postgres gives real foreign keys, unique constraints (one registration per email per event) and row locking to stop overbooking. |
| Auth | **bcrypt (12 rounds) + signed JWT in an httpOnly cookie** (`jose`) | No third-party auth service; the user is re-loaded from the DB on every request so suspensions apply instantly |
| Email | **Resend** | Confirmation + password-reset emails |
| Files | **Local disk** (`uploads/`), served by `/api/uploads/[name]` | Allowed by the brief. Validated by magic bytes, 3 MB max. See *Known issues* for hosting caveats. |
| Charts | Recharts | Trend / per-event / capacity charts |
| Tests | Vitest (unit + API end-to-end) | |

## Setup (local)

Prerequisites: Node 20+ and a PostgreSQL database.

```bash
npm install --legacy-peer-deps
cp .env.example .env            # then edit: DATABASE_URL, AUTH_SECRET, RESEND_API_KEY
npx prisma migrate deploy       # creates the tables (use `npm run db:migrate` while developing)
npm run db:seed                 # categories + development demo accounts
npm run dev                     # http://localhost:3000
```

Environment variables (`.env.example`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | 32+ random chars used to sign session cookies (`openssl rand -base64 48`) |
| `APP_URL` | Public base URL, used in email links |
| `RESEND_API_KEY` | Resend API key. **If empty, emails are printed to the server console** (dev fallback) |
| `EMAIL_FROM` | Sender. `onboarding@resend.dev` works for testing but **only delivers to the email of your own Resend account**; to email real attendees, verify a domain in Resend and use an address on it |
| `SEED_ADMIN_PASSWORD` | Optional, dev seed only |

Verify email: `npm run email:test -- delivered@resend.dev` (Resend's test inbox), or pass your own Resend-account email.

### Docker

```bash
AUTH_SECRET=$(openssl rand -base64 48) docker compose up --build
```
Starts Postgres + the app on :3000, runs migrations and seeds categories on boot. *(Compose file is validated; the image build was not exercised in my environment.)*

### Tests

```bash
npm run build && npm start      # in one terminal
npm test                        # unit + end-to-end API tests (needs the app on :3000 and a seeded DB)
```
40 tests: validation, availability maths, auth, CSRF, cross-organization isolation, duplicate prevention, deadline,
per-ticket capacity, **8 concurrent registrations for 1 seat (exactly 1 succeeds)**, cancel/reconfirm, CSV, admin
suspend/take-down, and every page rendering. Set `E2E_BASE_URL` to test another host.

## Test credentials (development seed only)

| Role | Email | Password |
|---|---|---|
| Organization | `demo@techclub.dev` | `Demo@12345` |
| Platform admin | `admin@eventhub.local` → `/admin/login` | `Admin@12345` |

The seed also creates a published event: `/event/techfest-2027`. In `NODE_ENV=production` the seed only creates
categories — **no demo users or events**.

## How it works

1. **Sign up** (`/signup`): name, contact, email, phone, password, description, website, logo.
2. **Create event** (`/dashboard/events/new`) → opens the **event workspace** with a guided checklist:
   **Details → Landing page → Form → Tickets → Publish**.
3. **Landing page builder**: 2 templates (Classic, Modern), primary/accent colors, font, light/dark; heading, sub-heading, highlights;
   sections *About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact* — add / remove / reorder (up/down), image uploads; live preview + owner-only draft preview.
4. **Form builder**: name & email always collected; presets (phone, college, course, year, company, designation, age, gender, address) or custom fields;
   9 types (text, long text, email, phone, number, dropdown, radio, checkbox, date); required flag; options; min/max length and number ranges. Live preview.
5. **Tickets**: categories with seats, optional overall limit, registration open/close dates. Remaining seats shown publicly; registration stops automatically when full or after the deadline.
6. **Publish** (blocked with a clear list if incomplete), unpublish, close/reopen registrations, cancel or delete the event.
7. **Visitors** open `/event/<slug>`, pick a ticket, fill the form → unique ID (`REG-XXXXXXXX`), confirmation page + confirmation email.
8. **Participants**: search (name/email/phone/ID), filter (event, ticket, status, date range), detail view with every answer, cancel/reconfirm, **CSV export** (dynamic columns).
9. **Dashboard / analytics**: totals, active/upcoming/past events, recent registrations, 30-day trend, per-event registrations, capacity utilization — all from DB queries.
10. **Admin panel** (bonus): platform stats, suspend/activate organizations, take down / restore events, users, activity log.
11. **Browse** (`/events`): public search by name, category and date.

## API overview

REST under `/api`, JSON in/out, Zod-validated, status codes `400/401/403/404/409/429`, centralized error handler (`src/lib/api.ts`).

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register` (alias `POST /organizations`), `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
| Organization | `GET/PATCH /organizations/me` |
| Events | `GET/POST /events`, `GET/PATCH/DELETE /events/:id`, `PUT /events/:id/{page,tickets,form}`, `POST /events/:id/publish` (`publish, unpublish, close_registration, open_registration, cancel`) |
| Public | `GET /public/events/:slug`, `POST /events/:id/register` |
| Registrations | `GET /registrations`, `GET /registrations/:id`, `PATCH /registrations/:id/status`, `GET /events/:id/registrations/export` |
| Analytics | `GET /analytics/overview` |
| Admin | `GET /admin/{organizations,events,users}`, `PATCH /admin/organizations/:id/status`, `PATCH /admin/events/:id/status` |
| Misc | `GET /categories`, `POST /uploads`, `GET /uploads/:name` |

## Database schema

```mermaid
erDiagram
  Organization ||--o{ User : has
  Organization ||--o{ Event : owns
  EventCategory ||--o{ Event : classifies
  Event ||--o{ TicketCategory : offers
  Event ||--o{ FormField : collects
  Event ||--o{ Registration : receives
  TicketCategory ||--o{ Registration : chosen_in
  User ||--o{ PasswordResetToken : requests
  User ||--o{ ActivityLog : performs
```

Key decisions (`prisma/schema.prisma`):
- `Registration`: **`@@unique([eventId, email])`** (duplicate prevention at DB level), `code` unique (registration ID), `answers` JSON holds every submitted field keyed by `FormField.key`, `ticketCategoryId` FK (`Restrict`).
- `TicketCategory`: `@@unique([eventId, name])`, `quantity`; `Event.maxRegistrations` is an optional overall cap (the smaller of the two applies).
- `FormField` is a real table (not JSON) so form definitions are queryable/orderable; options/validation are JSON.
- `Event.page` (JSON) stores template, theme and ordered sections — a document that is always edited as a whole, validated with Zod on write and defaulted on read.
- Cascade deletes: Organization → Users/Events; Event → Tickets/Fields/Registrations. Indexes on `(organizationId,status)`, `(status,startAt)`, `(eventId,status)`, `createdAt`.
- `PasswordResetToken` stores only a SHA-256 hash of the token; `ActivityLog` records key actions for the admin panel.

## Security

- bcrypt (12 rounds) password hashing; constant-time-ish login (dummy hash for unknown emails); generic responses on forgot-password.
- httpOnly + SameSite=Lax (+ Secure in production) cookie; the user is re-read from the DB each request.
- **Organization isolation is enforced server-side**: every event/registration query is scoped by the caller's `organizationId` taken from the session (never from the request); foreign IDs return 404. Covered by tests.
- Role checks on server (`requireOrgUser`, `requirePlatformAdmin`, page guards). Suspended orgs are logged out immediately.
- Overbooking prevented with a transaction + `SELECT … FOR UPDATE` on the event row.
- Zod validation on every endpoint (client + server); Prisma parameterises all queries.
- In-memory rate limits on login, register, forgot/reset password, registration and uploads. CSRF: same-origin check on mutating requests + SameSite cookies.
- Uploads: magic-byte sniffing (JPG/PNG/WebP/GIF only), 3 MB cap, random filenames, `nosniff`; no SVG.
- CSV export neutralises spreadsheet formula injection. Secrets only in `.env` (git-ignored).

## Features: completed / skipped

**Completed:** all Core modules 1–9; UI/UX module 11; **Bonus:** admin panel, two landing templates, registrations-over-time & analytics charts, automated tests, password reset.

**Skipped:** drag-and-drop section ordering (up/down buttons used), QR-code tickets, file-upload form fields, multiple event images / promo video, waitlist, payments (not required), shadcn/ui.

## Assumptions

- "Active event" = published and not yet ended. "Past" = ended.
- Registration is unique per event **by email**; a cancelled registrant may register again (the record is re-activated).
- Cancelling a registration frees its seat; reconfirming re-checks capacity.
- Name and email fields are mandatory in every form (they identify the registrant).
- If no registration-close date is set, registration stays open until the event ends; no open date = open immediately.
- The event time zone is chosen by the organizer and used for display; the picker inputs use the organizer's browser time zone.
- A published event's URL can't change (so shared links don't break) — unpublish first.
- Online meeting links are shown only on the confirmation page/email, not on the public page.
- Only the owner (or platform admin) can see unpublished/cancelled events; those return 404 publicly.
- Platform admin accounts are created by seed, not through sign-up.

## Known issues / limitations

- **Uploads live on local disk.** On serverless hosts (e.g. Vercel) files vanish between deployments — use a persistent disk/volume (Render, Railway, Docker volume) or swap `src/lib/uploads.ts` for S3/Cloudinary.
- Rate limiting is per-process memory and keyed on `X-Forwarded-For`; run behind a proxy that sets it (Vercel, Render, nginx) and use Redis/Upstash for multiple instances. If the app is exposed directly, that header is client-controlled and limits can be bypassed.
- Resend's `onboarding@resend.dev` sender only delivers to your own account email until you verify a domain.
- Email is sent synchronously in the request (failures are logged and never block registration); a job queue would be better at scale.
- No email verification on sign-up; no waitlist; the browser-based UI flow was verified with a scripted Chrome run but not on Safari/Firefox.
- Docker image build not exercised here.

## Deployment

1. Provision PostgreSQL; set `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, `RESEND_API_KEY`, `EMAIL_FROM`.
2. Build: `npm ci --legacy-peer-deps && npm run build`. Release step: `npx prisma migrate deploy && npx prisma db seed`.
3. Start: `npm start` (or use the provided `Dockerfile`), with a persistent volume mounted at `/app/uploads`.


## Builder & design update

**Event creation wizard** — five validated steps with a progress indicator (Basic information → Date & location → Organizer →
Media → Registration window). Each step is validated before you can continue; the event is saved as a draft, then the workspace
continues with Tickets → Landing page → Registration form → Preview & publish. New fields: tags, pincode, gallery images (up to 8)
and a promotional video (YouTube / Vimeo links are embedded; any other URL is ignored).

**Landing page builder** — three templates (Classic, Modern, College fest), section add / remove / reorder / **hide-show**, and
theme controls (primary, accent, background, text and button colours, font, light/dark, button style, corner radius). The live preview
is the real public page rendered in an `<iframe>` at `/builder-preview/[id]` (owner-only, ownership re-checked on the server) and
fed the *unsaved* config via same-origin `postMessage`, so the **Desktop / Tablet / Mobile** switch uses true responsive widths.
Page data is structured JSON validated by Zod; no user HTML or JavaScript is ever rendered.

**Registration form builder** — every field also has placeholder, help text and default value. Each registration stores a
`formSchemaSnapshot` (labels, types, options as the visitor saw them), so editing the form later never rewrites history. The participant
detail view and the CSV export use the snapshot, including columns for fields that were later removed.

**Dashboard** — top bar with theme toggle, notifications (latest registrations, unread badge) and a profile menu. Confirmation page has a
QR code (links to the registration) and print / save-as-PDF.

**Design system** — Midnight Navy + Electric Indigo, dark by default with a light theme (sun/moon toggle, saved in `localStorage`).
All colours are defined once in `src/app/globals.css`. Public event pages keep the organizer's own light/dark choice.

### Not implemented (be aware)
- shadcn/ui and Cloudinary are not used (hand-built primitives; uploads go to local disk — see *Known issues*).
- Section reordering uses Up/Down buttons, not drag-and-drop. No waitlist, no file-upload field type.
- The QR code is not verified by a scanner endpoint; tickets are printed/saved from the browser, not generated as PDF files.
- The event wizard covers the details stages; tickets, landing page and form are separate workspace tabs rather than extra wizard steps.

### Default event photos
Events without an uploaded banner show a default cover chosen by category (`src/lib/event-covers.ts`, files in `public/event-covers/`). These are free-to-use photos from [Unsplash](https://unsplash.com/license), stored locally so the site does not depend on a third party at runtime. An organizer's own banner always takes priority.
