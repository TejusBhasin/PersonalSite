import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import useRssFeed from "@/hooks/useRssFeed";
import FeedItem from "@/components/rss/FeedItem";

export default function ReadingStrip() {
  const node = useRef(null);
  const [inView, setInView] = useState(false);

  // Sources are only pulled once the section is scrolled into view, so a visitor who
  // never reaches it never triggers a round of feed requests.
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

  const { items, feeds, loading, error } = useRssFeed(6, { enabled: inView });

  return (
    <div ref={node}>
      <ul className="border-t border-border">
        {loading &&
          [0, 1, 2, 3].map((key) => (
            <li key={key} className="border-b border-border py-4">
              <div className="h-3 w-24 animate-pulse bg-muted" />
              <div className="mt-2.5 h-4 w-2/3 animate-pulse bg-muted" />
            </li>
          ))}

        {!loading && error && (
          <li className="border-b border-border py-4 text-[13px] text-muted-foreground">
            The feed is quiet right now.
          </li>
        )}

        {!loading && !error && items.map((item) => <FeedItem key={item.id} item={item} compact />)}

        {!loading && !error && items.length === 0 && (
          <li className="border-b border-border py-4 text-[13px] text-muted-foreground">No stories yet.</li>
        )}
      </ul>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          {feeds.length || 0} sources
        </p>
        <Link to="/rss" className="text-link font-mono text-[10.5px] uppercase tracking-[0.1em]">
          All stories
        </Link>
      </div>
    </div>
  );
}