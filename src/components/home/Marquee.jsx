import { neonTextAt } from "@/lib/neon";

// An endless horizontal band. The list is rendered twice and the track slides exactly half its
// width, so the loop has no seam. CSS-only: it costs nothing on the main thread.
export default function Marquee({ items = [], reverse = false, duration = 46 }) {
  // Three copies per half, so even a very wide screen never reaches the end of the loop.
  const half = Array.from({ length: 3 }).flatMap(() => items);
  const row = [...half, ...half];

  return (
    <div className="marquee-wrap overflow-hidden border-y border-border bg-background py-4 sm:py-5">
      <div
        className={`marquee ${reverse ? "marquee-rev" : ""}`}
        style={{ "--marquee-duration": `${duration}s` }}
      >
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
            <span className="display text-2xl text-foreground sm:text-4xl">{item}</span>
            <span className={`text-base ${neonTextAt(index)}`} aria-hidden="true">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}