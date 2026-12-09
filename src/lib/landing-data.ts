import type { LandingEvent } from "@/components/event-page/types";
import { coverFor } from "./event-covers";

type Row = {
  id: string; slug: string; title: string; shortDescription: string | null; description: string | null; bannerUrl: string | null; logoUrl: string | null;
  startAt: Date; endAt: Date; timezone: string; mode: "OFFLINE" | "ONLINE" | "HYBRID"; venue: string | null; address: string | null; city: string | null; state: string | null; country: string | null;
  organizerName: string; contactEmail: string; contactPhone: string | null; registrationEndsAt: Date | null;
  tags: string[]; pincode: string | null; promoVideoUrl: string | null; galleryUrls: string[];
  category: { name: string } | null; organization: { name: string; logoUrl: string | null; website: string | null };
};

/** Serialises DB rows into plain props (Dates -> ISO) for the landing renderer. Meeting URL is intentionally NOT included. */
export function toLandingEvent(e: Row): LandingEvent {
  return {
    id: e.id, slug: e.slug, title: e.title, shortDescription: e.shortDescription, description: e.description, bannerUrl: e.bannerUrl || coverFor(e.category?.name, e.id), logoUrl: e.logoUrl,
    startAt: e.startAt.toISOString(), endAt: e.endAt.toISOString(), timezone: e.timezone, mode: e.mode, venue: e.venue, address: e.address,
    city: e.city, state: e.state, country: e.country, organizerName: e.organizerName, contactEmail: e.contactEmail, contactPhone: e.contactPhone,
    registrationEndsAt: e.registrationEndsAt?.toISOString() ?? null, categoryName: e.category?.name ?? null, organization: e.organization,
    tags: e.tags, pincode: e.pincode, promoVideoUrl: e.promoVideoUrl, galleryUrls: e.galleryUrls,
  };
}
