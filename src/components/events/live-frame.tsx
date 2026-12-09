"use client";
import { useEffect, useState } from "react";
import { EventLanding } from "@/components/event-page/landing";
import type { LandingProps } from "@/components/event-page/types";
import { pageConfigSchema } from "@/lib/page-config";

/** Runs inside the builder's iframe: renders the real landing page and re-renders when the editor posts a new config. */
export function LiveFrame(props: Omit<LandingProps, "preview">) {
  const [page, setPage] = useState(props.page);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "eh-page") return; // same-origin only
      const r = pageConfigSchema.safeParse(e.data.cfg);
      if (r.success) setPage(r.data);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "eh-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMsg);
  }, []);
  return <EventLanding {...props} page={page} preview />;
}
