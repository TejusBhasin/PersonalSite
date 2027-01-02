import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw } from "lucide-react";
import useRssFeed from "@/hooks/useRssFeed";
import FeedItem from "@/components/rss/FeedItem";
import ThemeToggle from "@/components/ThemeToggle";
import { feedColor } from "@/lib/neon";
import useSiteTexts from "@/hooks/useSiteTexts";

const PAGE = 18;

export default function Rss() {
  const texts = useSiteTexts();
  const { items, feeds, loading, error, reload } = useRssFeed(80);
  const [source, setSource] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const [refreshing, setRefreshing] = useState(false);

  const sources = useMemo(() => {
    const seen = new Map();
    items.forEach((item) => {
      if (!seen.has(item.source)) seen.set(item.source, item.color);
    });
    return [...seen.entries()].map(([label, color]) => ({ label, color }));
  }, [items]);

  const filtered = source === "all" ? items : items.filter((item) => item.source === source);
  const visible = filtered.slice(0, shown);

  const refresh = async () => {
    setRefreshing(true);
    await reload({ fresh: true });
    setRefreshing(false);
  };

  const pick = (value) => {
    setSource(value);
    setShown(PAGE);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-full max-w-[1080px] items-center gap-3 px-5 sm:px-8 lg:px-10">
          <Link to="/" className="font-display text-[15.5px] leading-none tracking-[-0.01em]">
            {texts?.brand_name ?? "Tejus Bhasin"}
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            / feed
          </span>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              className="btn-outline h-8"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <ThemeToggle />
            <Link to="/" className="btn-outline h-8">
              <ArrowLeft className="h-3.5 w-3.5" />
              Site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1080px] px-5 pb-24 pt-12 sm:px-8 lg:px-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Live · {feeds.length || 0} sources
        </p>
        <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,3.2rem)] leading-[1.02] tracking-[-0.03em]">
          The feed
        </h1>
        <p className="mt-4 max-w-[64ch] text-[15px] leading-relaxed text-muted-foreground">
          A live summary of the sources I follow: AI, civic policy, hardware, and whatever else caught
          my eye this week.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-3">
          <button
            type="button"
            onClick={() => pick("all")}
            className={`nav-link ${source === "all" ? "nav-link-active" : ""}`}
          >
            All
          </button>
          {sources.map((entry) => {
            const color = feedColor(entry.color);
            const active = source === entry.label;
            return (
              <button
                key={entry.label}
                type="button"
                onClick={() => pick(entry.label)}
                className={`nav-link inline-flex items-center gap-2 ${active ? "nav-link-active" : ""}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} aria-hidden="true" />
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2">
          {loading &&
            [0, 1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="border-b border-border py-4">
                <div className="h-3 w-28 animate-pulse bg-muted" />
                <div className="mt-2.5 h-4 w-2/3 animate-pulse bg-muted" />
                <div className="mt-2 h-3 w-1/2 animate-pulse bg-muted" />
              </div>
            ))}

          {!loading && error && (
            <div className="border-b border-border py-6">
              <p className="text-[13.5px] text-foreground">{error}</p>
              <button type="button" onClick={reload} className="pill mt-4">
                Try again
              </button>
            </div>
          )}

          {!loading && !error && visible.map((item) => <FeedItem key={item.id} item={item} />)}

          {!loading && !error && visible.length === 0 && (
            <p className="border-b border-border py-6 text-[13.5px] text-muted-foreground">
              Nothing here yet. Feeds are managed from the site admin page.
            </p>
          )}
        </div>

        {!loading && !error && shown < filtered.length && (
          <button
            type="button"
            onClick={() => setShown((value) => value + PAGE)}
            className="btn-outline mt-8"
          >
            Load more
          </button>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Curated by {texts?.brand_name ?? "Tejus Bhasin"}
          </p>
          <Link to="/" className="text-link font-mono text-[10.5px] uppercase tracking-[0.1em]">
            Back to the site
          </Link>
        </div>
      </main>
    </div>
  );
}