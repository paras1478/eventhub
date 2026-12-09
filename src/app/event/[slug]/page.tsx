import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicEvent } from "@/lib/public-event";
import { readPageConfig } from "@/lib/page-config";
import { toFieldDefs } from "@/lib/registration";
import { toLandingEvent } from "@/lib/landing-data";
import { EventLanding } from "@/components/event-page/landing";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getPublicEvent((await params).slug);
  if (!d) return { title: "Event not found" };
  return { title: d.event.title, description: d.event.shortDescription ?? undefined,
    openGraph: { title: d.event.title, description: d.event.shortDescription ?? undefined, images: d.event.bannerUrl ? [d.event.bannerUrl] : undefined } };
}

export default async function PublicEvent({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getPublicEvent((await params).slug);
  if (!d) notFound(); // unpublished / cancelled / taken-down / unknown all look the same
  return <EventLanding event={toLandingEvent(d.event)} page={readPageConfig(d.event.page)} fields={toFieldDefs(d.event.formFields)} availability={d.availability} />;
}
