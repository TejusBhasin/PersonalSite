import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useRssFeed from "@/hooks/useRssFeed";
import FeedItem from "@/components/rss/FeedItem";

export default function FeedStrip() {
  const node = useRef(null);
  const [inView, setInView] = useState(false);

  // The sources are only pulled once the strip is actually scrolled into view, so a visitor who
  // never reaches the bottom of the page never triggers a round of feed requests.
  useEffect(() => {
    if (!node.current || inView) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(node.current);
    return () => observer.disconnect();
  }, [inView]);

  // Enough for a full pass over every source plus a few repeats, so no feed is ever missing here.
  const { items, feeds, loading, error } = useRssFeed(8, { enabled: inView });

  return (
    <section ref={node} className="border-t border-border bg-secondary/30">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.62fr_1fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="eyebrow">Signal</p>
            <h2 className="display mt-4 text-3xl text-foreground sm:text-5xl">What I&rsquo;m reading</h2>
            <p className="mt-5 max-w-sm text-[14.5px] leading-relaxed text-muted-foreground">
              A live summary of my interests, pulled from the {feeds.length || "handful of"} feeds I actually follow:
              aviation, AI, civic policy, hardware, and the occasional science story.
            </p>
            <Link to="/rss" className="pill mt-7 !px-6 !py-3">
              Open the feed
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {loading &&
              [0, 1, 2, 3].map((key) => (
                <div key={key} className="h-32 animate-pulse rounded-sm border border-border bg-card/40" />
              ))}

            {!loading && error && (
              <p className="text-[13px] text-muted-foreground">
                The feed is quiet right now. <Link to="/rss" className="link-underline">Try the full feed</Link>.
              </p>
            )}

            {!loading && !error && items.map((item) => <FeedItem key={item.id} item={item} compact />)}

            {!loading && !error && items.length === 0 && (
              <p className="text-[13px] text-muted-foreground">No stories yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}