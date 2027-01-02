import { FEED_COLORS } from "@/lib/neon";

// The left column of the about section: the facts that would otherwise sit in a paragraph, so
// the text column is never stranded next to empty space.
export default function AboutPanel({ status = "", interests = [] }) {
  const school = status.split("·")[0]?.trim() || status;
  const year = (status.match(/\d{4}/) || [])[0];

  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <div className="neon neon-2 rounded-sm bg-card p-6 sm:p-7">
        {year && (
          <>
            <p className="eyebrow">Class of</p>
            <p className="display mt-4 text-[clamp(2.6rem,7vw,4rem)] text-foreground">{year}</p>
            <div className="hairline my-7" />
          </>
        )}

        <p className="eyebrow">School</p>
        <p className="mt-2 text-[15px] leading-snug text-foreground">{school}</p>

        <div className="hairline my-6" />

        <p className="eyebrow">Focus</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {interests.slice(0, 4).map((interest, index) => {
            const color = FEED_COLORS[index % FEED_COLORS.length];
            return (
              <li
                key={interest}
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-foreground/80"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                {interest}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}