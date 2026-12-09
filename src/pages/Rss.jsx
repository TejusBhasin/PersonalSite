import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Rss as RssIcon } from "lucide-react";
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-5 sm:px-6">
          <Link to="/" className="display text-[15px] tracking-tight">
            {texts?.brand_name ?? "Tejus Bhasin"}
          </Link>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:block">
            / feed
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={refresh}
              disabled={refreshing}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-foreground disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <ThemeToggle />
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 pb-24 pt-14 sm:px-6">
        <p className="eyebrow inline-flex items-center gap-2">
          <RssIcon className="h-3.5 w-3.5" />
          Live · {feeds.length || 0} sources
        </p>
        <h1 className="display mt-4 text-[clamp(2.6rem,11vw,5.5rem)]">The feed</h1>
        <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground">
          A live summary of my interests, pulled straight from the sources I follow: aviation, AI, civic policy,
          hardware, and whatever else caught my eye this week.
        </p>

        <div className="mt-9 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setSource("all");
              setShown(PAGE);
            }}
            className={`inline-flex h-8 items-center rounded-full border px-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
              source === "all" ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground"
            }`}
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
                onClick={() => {
                  setSource(entry.label);
                  setShown(PAGE);
                }}
                className={`inline-flex h-8 items-center gap-2 rounded-full border px-4 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  active ? "border-foreground text-foreground" : "border-border text-muted-foreground hover:border-foreground"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${color.dot}`} />
                {entry.label}
              </button>
            );
          })}
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {loading &&
            [0, 1, 2, 3, 4, 5].map((key) => (
              <div key={key} className="h-40 animate-pulse rounded-sm border border-border bg-card/40" />
            ))}

          {!loading && error && (
            <div className="sm:col-span-2 border border-destructive/40 p-6">
              <p className="text-[13.5px] text-foreground">{error}</p>
              <button
                type="button"
                onClick={reload}
                className="pill mt-4 !px-5 !py-2 !text-[10px]"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && visible.map((item) => <FeedItem key={item.id} item={item} />)}

          {!loading && !error && visible.length === 0 && (
            <p className="sm:col-span-2 text-[13.5px] text-muted-foreground">
              Nothing here yet. Feeds are managed from the site admin page.
            </p>
          )}
        </div>

        {!loading && !error && shown < filtered.length && (
          <button
            type="button"
            onClick={() => setShown((value) => value + PAGE)}
            className="pill mx-auto mt-10 flex !px-7 !py-3"
          >
            Load more
          </button>
        )}

        <div className="hairline my-12" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="eyebrow">Curated by {texts?.brand_name ?? "Tejus Bhasin"}</p>
          <Link to="/" className="link-underline text-[12px] font-medium">
            Back to the site
          </Link>
        </div>
      </main>
    </div>
  );
}