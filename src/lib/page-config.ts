import { z } from "zod";

export const SECTION_TYPES = ["about", "schedule", "speakers", "sponsors", "venue", "faqs", "contact"] as const;
export type SectionType = (typeof SECTION_TYPES)[number];

export const SECTION_LABELS: Record<SectionType, string> = {
  about: "About the Event", schedule: "Event Schedule", speakers: "Speakers / Guests",
  sponsors: "Sponsors", venue: "Venue Details", faqs: "FAQs", contact: "Contact Information",
};

const url = z.string().trim().max(500).refine((v) => v === "" || /^(https?:\/\/|\/api\/uploads\/)/i.test(v), "Must be an http(s) URL");
const text = (n: number) => z.string().trim().max(n);

export const sectionSchema = z.object({
  id: z.string().min(1).max(40),
  type: z.enum(SECTION_TYPES),
  visible: z.boolean().default(true),
  title: text(120),
  body: text(8000).default(""), // about / venue / contact
  items: z.array(z.object({
    title: text(160).default(""),   // schedule title | speaker name | sponsor name | faq question
    subtitle: text(160).default(""), // schedule time | speaker role | faq: unused
    text: text(2000).default(""),    // description / bio / answer
    imageUrl: url.default(""),       // speaker photo | sponsor logo
    link: url.default(""),           // sponsor website
  })).max(50).default([]),
});
export type Section = z.infer<typeof sectionSchema>;

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a hex color like #a855f7");
const optColor = z.union([color, z.literal("")]).default(""); // "" = automatic

export const pageConfigSchema = z.object({
  template: z.enum(["classic", "modern", "fest"]).default("classic"),
  theme: z.object({
    primary: color.default("#a855f7"),
    accent: color.default("#ec4899"),
    font: z.enum(["sans", "serif", "mono"]).default("sans"),
    mode: z.enum(["light", "dark"]).default("light"),
    background: optColor, text: optColor, button: optColor,
    buttonStyle: z.enum(["rounded", "pill", "square"]).default("rounded"),
    radius: z.enum(["sm", "md", "xl"]).default("md"),
  }).default({ primary: "#a855f7", accent: "#ec4899", font: "sans", mode: "light", background: "", text: "", button: "", buttonStyle: "rounded", radius: "md" }),
  heroHeading: text(160).default(""),
  heroSubheading: text(300).default(""),
  highlights: z.array(text(200)).max(12).default([]),
  sections: z.array(sectionSchema).max(30).default([]),
});
export type PageConfig = z.infer<typeof pageConfigSchema>;

export function newSection(type: SectionType): Section {
  return {
    id: Math.random().toString(36).slice(2, 10),
    type,
    visible: true,
    title: SECTION_LABELS[type],
    body: "",
    items: [],
  };
}

export function defaultPageConfig(): PageConfig {
  return pageConfigSchema.parse({
    sections: (["about", "schedule", "speakers", "venue", "faqs", "contact"] as SectionType[]).map(newSection),
  });
}

/** Parses whatever is stored in Event.page; falls back to defaults so old/empty rows never break rendering. */
export function readPageConfig(raw: unknown): PageConfig {
  const r = pageConfigSchema.safeParse(raw);
  return r.success && Object.keys(raw as object).length ? r.data : defaultPageConfig();
}

export const FONT_STACKS = {
  sans: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
} as const;
