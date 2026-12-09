"use client";
// Persisted "sidebar collapsed" preference, shared by the sidebar and the top bar.
// useSyncExternalStore keeps it SSR-safe (server renders expanded) and in sync across tabs and components.
import { useSyncExternalStore } from "react";

const KEY = "eh-sidebar";
const EVT = "eh-sidebar-change";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(EVT, cb);
  return () => { window.removeEventListener("storage", cb); window.removeEventListener(EVT, cb); };
};

export function useSidebarCollapsed() {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) === "1", () => false);
}

export function toggleSidebar() {
  localStorage.setItem(KEY, localStorage.getItem(KEY) === "1" ? "0" : "1");
  window.dispatchEvent(new Event(EVT));
}
