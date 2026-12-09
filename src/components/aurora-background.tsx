/**
 * AnimatedAuroraBackground: one fixed, full-viewport layer of slowly drifting, blurred colour blobs and light waves.
 * Mounted once in the root layout so it stays continuous across every page and navigation.
 * Pure CSS animation (see `.aurora*` in globals.css): no JS, GPU-friendly, and disabled for prefers-reduced-motion.
 */
export function AnimatedAuroraBackground() {
  return (
    <div aria-hidden className="aurora">
      <span className="aurora-blob ab-1" />
      <span className="aurora-blob ab-2" />
      <span className="aurora-blob ab-3" />
      <span className="aurora-blob ab-4" />
      <span className="aurora-blob ab-5" />
      <span className="aurora-blob ab-6" />
      <span className="aurora-wave aw-1" />
      <span className="aurora-wave aw-2" />
      <span className="aurora-vignette" />
    </div>
  );
}
