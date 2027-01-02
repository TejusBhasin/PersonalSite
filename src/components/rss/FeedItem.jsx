import { ArrowUpRight } from "lucide-react";
import { feedColor } from "@/lib/neon";
import { timeAgo } from "@/lib/feed";

// A headline row. The source keeps its colour as a single dot, nothing more.
export default function FeedItem({ item, compact = false }) {
  const color = feedColor(item.color);

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group block border-b border-border py-4 transition-colors hover:bg-secondary/40"
    >
      <div className="flex items-center gap-2">
        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${color.dot}`} aria-hidden="true" />
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {item.source}
        </span>
        {item.date && (
          <span className="ml-auto shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground/70">
            {timeAgo(item.date)}
          </span>
        )}
      </div>

      <h3
        className={`mt-2 flex items-start gap-2 pr-2 text-foreground ${
          compact ? "text-[14.5px] leading-snug" : "text-[16px] leading-snug"
        }`}
      >
        <span className="min-w-0">{item.title}</span>
        <ArrowUpRight className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </h3>

      {!compact && item.summary && (
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{item.summary}</p>
      )}
    </a>
  );
}