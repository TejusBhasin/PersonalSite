import { ArrowUpRight } from "lucide-react";
import { feedColor } from "@/lib/neon";
import { timeAgo } from "@/lib/feed";

export default function FeedItem({ item, compact = false }) {
  const color = feedColor(item.color);

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className={`neon neon-hover group flex h-full flex-col bg-card/60 p-5 ${color.border}`}
    >
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color.dot}`} />
        <span className="eyebrow truncate">{item.source}</span>
        {item.date && <span className="eyebrow ml-auto shrink-0">{timeAgo(item.date)}</span>}
      </div>

      <h3
        className={`mt-3 font-semibold leading-snug text-foreground ${
          compact ? "text-[14px]" : "text-[15.5px] sm:text-base"
        }`}
      >
        {item.title}
      </h3>

      {!compact && item.summary && (
        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground">{item.summary}</p>
      )}

      <span className="mt-4 inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors group-hover:text-foreground">
        Read
        <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </a>
  );
}