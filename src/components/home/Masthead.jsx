import { ArrowUpRight } from "lucide-react";

const EMAIL = "mailto:tejusbhasin17@gmail.com";

// The opening screen does three jobs and stops: who this is, what they are doing
// right now, and the two or three ways to reach them. No parallax, no scroll cue.
export default function Masthead({ texts }) {
  const status = texts.brand_status || "";
  const subtitle = (texts.hero_subtitle || "").trim();
  // The status line already states school and class, so a subtitle that repeats either one
  // is dropped rather than printed twice.
  const year = (status.match(/\d{4}/) || [])[0];
  const school = status.split("·")[0].trim();
  const repeatsStatus =
    subtitle.toLowerCase() === status.trim().toLowerCase() ||
    (school && subtitle.toLowerCase().includes(school.toLowerCase())) ||
    (year && subtitle.includes(year));
  const showSubtitle = Boolean(subtitle) && !repeatsStatus;

  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16 lg:px-10">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_248px] lg:items-end lg:gap-16">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{status}</p>

          <h1 className="mt-5 font-display text-[clamp(2.4rem,5.6vw,3.9rem)] leading-[1.0] tracking-[-0.03em] text-foreground">
            {texts.brand_name}
          </h1>

          {showSubtitle && (
            <p className="mt-4 max-w-[54ch] text-[15.5px] leading-relaxed text-muted-foreground">{subtitle}</p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <a href={EMAIL} className="btn-solid">
              Email me
            </a>
            <a
              href="https://github.com/TejusBhasin"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              GitHub
              <ArrowUpRight className="h-3 w-3" />
            </a>
            <a
              href="https://www.linkedin.com/in/tejusbhasin/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              LinkedIn
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="w-full max-w-[248px] lg:justify-self-end">
          <img
            src="/portrait.jpg"
            alt={texts.brand_name || "Portrait"}
            width="496"
            height="620"
            fetchPriority="high"
            className="aspect-[4/5] w-full border border-border object-cover"
          />
        </div>
      </div>
    </section>
  );
}