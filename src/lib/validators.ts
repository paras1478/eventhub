import { z } from "zod";
import { FIELD_TYPES, hasOptions, isEmail, isPhone, type FieldTypeName } from "./forms";

const emailField = z.string().trim().toLowerCase().max(254).refine(isEmail, "Enter a valid email address");
const phoneField = z.string().trim().refine(isPhone, "Enter a valid phone number");
const optionalUrl = z
  .string().trim().max(500)
  .refine((v) => v === "" || /^https?:\/\//i.test(v), "Must start with http:// or https://")
  .optional().or(z.literal(""));
const uploadUrl = z.string().trim().max(500)
  .refine((v) => v === "" || /^\/api\/uploads\/[\w.-]+$/.test(v) || /^https?:\/\//i.test(v), "Invalid image URL")
  .optional().nullable();

export const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .max(100)
  .regex(/[A-Za-z]/, "Include a letter")
  .regex(/\d/, "Include a number");

export const orgRegisterSchema = z
  .object({
    organizationName: z.string().trim().min(2, "Enter the organization name").max(120),
    contactPerson: z.string().trim().min(2, "Enter the contact person's name").max(120),
    email: emailField,
    phone: phoneField,
    password: passwordSchema,
    confirmPassword: z.string(),
    description: z.string().trim().max(2000).optional(),
    website: optionalUrl,
    logoUrl: uploadUrl,
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

export const orgUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: phoneField,
  description: z.string().trim().max(2000).optional().nullable(),
  website: optionalUrl,
  logoUrl: uploadUrl,
});

export const loginSchema = z.object({ email: emailField, password: z.string().min(1, "Enter your password").max(100) });
export const forgotSchema = z.object({ email: emailField });
export const resetSchema = z.object({ token: z.string().min(20).max(200), password: passwordSchema });

// ---------- Events ----------
const dateStr = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date");

export const eventSchema = z
  .object({
    title: z.string().trim().min(3, "Event name must be at least 3 characters").max(150),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens").min(3).max(60).optional().or(z.literal("")),
    shortDescription: z.string().trim().max(300).optional().nullable(),
    description: z.string().trim().max(10000).optional().nullable(),
    categoryId: z.string().min(1).optional().nullable().or(z.literal("")),
    bannerUrl: uploadUrl,
    logoUrl: uploadUrl,
    startAt: dateStr,
    endAt: dateStr,
    timezone: z.string().trim().min(1).max(60).default("Asia/Kolkata"),
    mode: z.enum(["OFFLINE", "ONLINE", "HYBRID"]),
    venue: z.string().trim().max(200).optional().nullable(),
    address: z.string().trim().max(400).optional().nullable(),
    city: z.string().trim().max(100).optional().nullable(),
    state: z.string().trim().max(100).optional().nullable(),
    country: z.string().trim().max(100).optional().nullable(),
    meetingUrl: optionalUrl.nullable(),
    organizerName: z.string().trim().min(2, "Enter the organizer name").max(150),
    contactEmail: emailField,
    contactPhone: z.string().trim().max(30).optional().nullable().refine((v) => !v || isPhone(v), "Enter a valid phone number"),
    registrationStartsAt: dateStr.optional().nullable().or(z.literal("")),
    registrationEndsAt: dateStr.optional().nullable().or(z.literal("")),
    maxRegistrations: z.coerce.number().int().min(1, "Must be at least 1").max(1_000_000).optional().nullable().or(z.literal("")),
    pincode: z.string().trim().max(12).optional().nullable(),
    tags: z.array(z.string().trim().min(1).max(30)).max(10).optional().default([]),
    promoVideoUrl: optionalUrl.nullable(),
    galleryUrls: z.array(z.string().trim().max(500).refine((v) => /^\/api\/uploads\/[\w.-]+$/.test(v) || /^https?:\/\//i.test(v), "Invalid image URL")).max(8).optional().default([]),
  })
  .superRefine((d, ctx) => {
    const s = Date.parse(d.startAt), e = Date.parse(d.endAt);
    if (e <= s) ctx.addIssue({ code: "custom", path: ["endAt"], message: "End must be after the start" });
    const rs = d.registrationStartsAt ? Date.parse(d.registrationStartsAt) : null;
    const re = d.registrationEndsAt ? Date.parse(d.registrationEndsAt) : null;
    if (rs && re && re <= rs) ctx.addIssue({ code: "custom", path: ["registrationEndsAt"], message: "Registration must end after it starts" });
    if (re && re > e) ctx.addIssue({ code: "custom", path: ["registrationEndsAt"], message: "Registration must close before the event ends" });
    if ((d.mode === "ONLINE" || d.mode === "HYBRID") && d.meetingUrl === "") {
      /* meeting URL is only required for publishing, not drafts */
    }
  });
export type EventInput = z.infer<typeof eventSchema>;

export const ticketsSchema = z.object({
  tickets: z.array(z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "Name required").max(80),
    description: z.string().trim().max(300).optional().nullable(),
    quantity: z.coerce.number().int().min(1, "At least 1").max(1_000_000),
    price: z.coerce.number().int("Whole rupees only").min(0, "Can't be negative").max(1_000_000).optional().default(0),
  })).max(20),
}).superRefine((d, ctx) => {
  const seen = new Set<string>();
  d.tickets.forEach((t, i) => {
    const k = t.name.toLowerCase();
    if (seen.has(k)) ctx.addIssue({ code: "custom", path: ["tickets", i, "name"], message: "Duplicate category name" });
    seen.add(k);
  });
});

export const formFieldsSchema = z.object({
  fields: z.array(z.object({
    key: z.string().regex(/^[a-z0-9_]{1,40}$/),
    label: z.string().trim().min(1, "Label required").max(120),
    type: z.enum(FIELD_TYPES),
    required: z.boolean(),
    placeholder: z.string().trim().max(120).optional().nullable(),
    helpText: z.string().trim().max(240).optional().nullable(),
    defaultValue: z.string().trim().max(200).optional().nullable(),
    options: z.array(z.string().trim().min(1).max(100)).max(50).optional().nullable(),
    validation: z.object({
      minLength: z.coerce.number().int().min(0).optional(), maxLength: z.coerce.number().int().min(1).optional(),
      min: z.coerce.number().optional(), max: z.coerce.number().optional(),
    }).partial().optional().nullable(),
  })).min(2).max(40),
}).superRefine((d, ctx) => {
  const keys = new Set<string>();
  d.fields.forEach((f, i) => {
    if (keys.has(f.key)) ctx.addIssue({ code: "custom", path: ["fields", i, "key"], message: "Duplicate field" });
    keys.add(f.key);
    if (hasOptions(f.type as FieldTypeName) && (!f.options || f.options.length < 1))
      ctx.addIssue({ code: "custom", path: ["fields", i, "options"], message: "Add at least one option" });
  });
  if (!d.fields.some((f) => f.key === "full_name")) ctx.addIssue({ code: "custom", path: ["fields"], message: "Full name field is required" });
  if (!d.fields.some((f) => f.key === "email")) ctx.addIssue({ code: "custom", path: ["fields"], message: "Email field is required" });
});

export const registrationSubmitSchema = z.object({
  ticketCategoryId: z.string().min(1, "Choose a ticket category"),
  answers: z.record(z.string(), z.unknown()),
});

export const registrationStatusSchema = z.object({ status: z.enum(["CONFIRMED", "CANCELLED"]) });
