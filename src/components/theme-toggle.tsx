"use client";
import { Moon, Sun } from "lucide-react";

/** Sun and moon are stacked in the same spot. Dark mode shows the sun (click for light);
 *  light mode shows the moon (click for dark). Visibility is pure CSS, so there is no hydration flash. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const light = document.documentElement.classList.toggle("light");
    try { localStorage.setItem("eh-theme", light ? "light" : "dark"); } catch { /* storage unavailable */ }
  }
  return (
    <button type="button" onClick={toggle} aria-label="Toggle light / dark theme" title="Toggle theme"
      className={`relative h-10 w-10 shrink-0 rounded-full border border-slate-200 bg-slate-100 text-slate-700 transition-colors hover:border-indigo-400/60 hover:text-indigo-600 ${className}`}>
      <Sun className="theme-icon theme-sun h-[18px] w-[18px]" />
      <Moon className="theme-icon theme-moon h-[18px] w-[18px]" />
    </button>
  );
}
