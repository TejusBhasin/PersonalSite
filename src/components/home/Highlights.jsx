import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";

const isExternal = (url) => /^https?:\/\//i.test(String(url || ""));
const hasExpired = (placard) =>
  Boolean(placard.expires_at) && new Date(placard.expires_at).getTime() <= Date.now();

function PlacardRow({ placard, featured }) {
  const linked = Boolean(placard.link_url);
  const external = isExternal(placard.link_url);
  const Tag = linked ? (external ? "a" : Link) : "div";
  const linkProps = linked
    ? external
      ? { href: placard.link_url, target: "_blank", rel: "noopener noreferrer" }
      : { to: placard.link_url }
    : {};

  return (
    <li>
      <Tag
        {...linkProps}
        className={`group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-border py-4 transition-colors sm:grid-cols-[104px_minmax(0,1fr)_auto] sm:gap-6 ${
          linked ? "hover:bg-secondary/40" : ""
        }`}
      >
        <span className="hidden pt-[3px] font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:block">
          {placard.subtitle || (featured ? "Featured" : "Note")}
        </span>

        <span className="min-w-0">
          <span
            className={`block font-display leading-snug text-foreground ${
              featured ? "text-[19px]" : "text-[16px]"
            }`}
          >
            {placard.title}
          </span>
          {placard.description && (
            <span className="mt-1.5 block max-w-[72ch] text-[13.5px] leading-relaxed text-muted-foreground">
              {placard.description}
            </span>
          )}
          {placard.subtitle && (
            <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:hidden">
              {placard.subtitle}
            </span>
          )}
        </span>

        {linked ? (
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
        ) : (
          <span className="w-4" />
        )}
      </Tag>
    </li>
  );
}

export default function Highlights({ placards = [], awards = [] }) {
  const [awardsOpen, setAwardsOpen] = useState(false);

  // A banner with an expiry drops into the list once it passes, so the news stays
  // on the page after the banner is gone.
  const featured = placards.filter((p) => p.size === "large" && !hasExpired(p));
  const rows = [
    ...placards.filter((p) => p.size === "large" && hasExpired(p)),
    ...placards.filter((p) => p.size !== "large"),
  ];

  if (!placards.length && !awards.length) {
    return <p className="text-[13px] text-muted-foreground">Nothing published here yet.</p>;
  }

  return (
    <ul className="border-t border-border">
      {featured.map((placard) => (
        <PlacardRow key={placard.id} placard={placard} featured />
      ))}
      {rows.map((placard) => (
        <PlacardRow key={placard.id} placard={placard} />
      ))}

      {awards.length > 0 && (
        <li>
          <button
            type="button"
            onClick={() => setAwardsOpen((open) => !open)}
            aria-expanded={awardsOpen}
            className="flex w-full items-start gap-4 border-b border-border py-4 text-left transition-colors hover:bg-secondary/40 sm:gap-6"
          >
            <span className="hidden w-[104px] shrink-0 pt-[3px] font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:block">
              {awards.length} {awards.length === 1 ? "award" : "awards"}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[16px] leading-snug text-foreground">
                Parliamentary debate
              </span>
              <span className="mt-1.5 block text-[13.5px] leading-relaxed text-muted-foreground">
                Competitive record, with placements and recognitions.
              </span>
            </span>
            <ChevronDown
              className={`mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                awardsOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {awardsOpen && (
            <ul className="border-b border-border bg-secondary/30">
              {awards.map((award) => (
                <li
                  key={award.id}
                  className="grid gap-1 border-b border-border/70 px-4 py-3.5 last:border-b-0 sm:pl-[128px] sm:pr-4"
                >
                  <div className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-[13.5px] font-medium text-foreground">{award.title}</span>
                    {award.issued_date && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        {award.issued_date}
                      </span>
                    )}
                  </div>
                  {(award.issuer || award.association) && (
                    <span className="text-[12px] text-muted-foreground">
                      {[award.issuer, award.association].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  {award.description && (
                    <span className="text-[12.5px] leading-relaxed text-muted-foreground">{award.description}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      )}
    </ul>
  );
}