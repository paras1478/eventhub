import type { EventAvailability } from "@/lib/availability";
import type { FieldDef } from "@/lib/forms";
import type { PageConfig } from "@/lib/page-config";

export type LandingEvent = {
  id: string; slug: string; title: string; shortDescription: string | null; description: string | null;
  bannerUrl: string | null; logoUrl: string | null; startAt: string; endAt: string; timezone: string; mode: "OFFLINE" | "ONLINE" | "HYBRID";
  venue: string | null; address: string | null; city: string | null; state: string | null; country: string | null;
  organizerName: string; contactEmail: string; contactPhone: string | null; registrationEndsAt: string | null; categoryName: string | null;
  organization: { name: string; logoUrl: string | null; website: string | null };
  tags: string[]; pincode: string | null; promoVideoUrl: string | null; galleryUrls: string[];
};
export type LandingProps = { event: LandingEvent; page: PageConfig; fields: FieldDef[]; availability: EventAvailability; preview?: boolean };
