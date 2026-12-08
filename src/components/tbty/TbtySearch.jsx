import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { tbtyFetch } from "@/lib/tbty/instances";
import VideoCard from "@/components/tbty/VideoCard";
import { fmtCount, listFrom, normalizeVideo, thumbUrl } from "@/lib/tbty/format";

const SORTS = [
  { id: "relevance", label: "Relevance" },
  { id: "upload_date", label: "Upload date" },
  { id: "view_count", label: "Views" },
  { id: "rating", label: "Rating" },
];
const DATES = [
  { id: "", label: "Any time" },
  { id: "hour", label: "Last hour" },
  { id: "today", label: "Today" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "year", label: "This year" },
];
const DURATIONS = [
  { id: "", label: "Any length" },
  { id: "short", label: "Under 4 min" },
  { id: "medium", label: "4-20 min" },
  { id: "long", label: "Over 20 min" },
];
const TYPES = [
  { id: "", label: "Videos" },
  { id: "channel", label: "Channels" },
  { id: "playlist", label: "Playlists" },
];

const keyOf = (item) => item.videoId || item.authorId || item.playlistId || item.title;

export default function TbtySearch({ query, onOpenVideo, onOpenChannel, onOpenPlaylist }) {
  const [filters, setFilters] = useState({ sort_by: "relevance", date: "", duration: "", type: "" });
  const [items, setItems] = useState([]);
  const [instance, setInstance] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!query) {
      setItems([]);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError("");
    setDone(false);
    tbtyFetch("/api/v1/search", { q: query, page: 1, ...filters })
      .then((res) => {
        if (cancelled) return;
        const list = listFrom(res.data);
        setItems(list);
        setInstance(res.instance);
        setPage(1);
        if (list.length === 0) setDone(true);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Search failed on every instance. Try again.");
        setItems([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [query, filters]);

  const loadMore = async () => {
    if (loading || done) return;
    const next = page + 1;
    setLoading(true);
    try {
      const res = await tbtyFetch("/api/v1/search", { q: query, page: next, ...filters });
      const list = listFrom(res.data);
      setItems((prev) => {
        const seen = new Set(prev.map(keyOf));
        return [...prev, ...list.filter((item) => !seen.has(keyOf(item)))];
      });
      setPage(next);
      if (list.length === 0) setDone(true);
    } catch {
      setDone(true);
    } finally {
      setLoading(false);
    }
  };

  const pick = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {SORTS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => pick("sort_by", option.id)}
            className={`tb-chip ${filters.sort_by === option.id ? "on" : ""}`}
          >
            {option.label}
          </button>
        ))}
        <select
          value={filters.date}
          onChange={(event) => pick("date", event.target.value)}
          className="tb-select ml-auto"
          aria-label="Upload date"
        >
          {DATES.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={filters.duration}
          onChange={(event) => pick("duration", event.target.value)}
          className="tb-select"
          aria-label="Duration"
        >
          {DURATIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={filters.type}
          onChange={(event) => pick("type", event.target.value)}
          className="tb-select"
          aria-label="Result type"
        >
          {TYPES.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {loading && items.length === 0 && (
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-video animate-pulse rounded-xl bg-[var(--tb-surface)]" />
              <div className="h-3.5 w-4/5 animate-pulse rounded bg-[var(--tb-surface)]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="tb-card flex flex-col items-center gap-2 p-8 text-center">
          <Search className="h-5 w-5 text-[var(--tb-dim)]" />
          <p className="text-[13px] text-[var(--tb-muted)]">{error}</p>
        </div>
      )}

      {!loading && !error && items.length === 0 && query && (
        <p className="py-10 text-center text-[13px] text-[var(--tb-dim)]">No results for “{query}”.</p>
      )}

      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {items.map((item) => {
          if (item.type === "channel") {
            return (
              <button
                key={item.authorId}
                type="button"
                onClick={() => onOpenChannel(item.authorId)}
                className="tb-card flex items-center gap-3 p-3 text-left transition-colors hover:border-[#3a3f48]"
              >
                <img
                  src={item.authorThumbnails?.[0]?.url || ""}
                  alt=""
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-full bg-[var(--tb-surface-2)] object-cover"
                />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold">{item.author}</span>
                  <span className="block text-[11px] text-[var(--tb-dim)]">
                    {fmtCount(item.subCount)} subscribers · {item.videoCount} videos
                  </span>
                </span>
              </button>
            );
          }
          if (item.type === "playlist") {
            return (
              <button
                key={item.playlistId}
                type="button"
                onClick={() => onOpenPlaylist(item.playlistId)}
                className="tb-card flex items-center gap-3 p-3 text-left transition-colors hover:border-[#3a3f48]"
              >
                <img
                  src={item.playlistThumbnail || thumbUrl(item.videos?.[0]?.videoId || "", instance)}
                  alt=""
                  loading="lazy"
                  className="h-14 w-24 shrink-0 rounded-lg bg-[var(--tb-surface-2)] object-cover"
                />
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-[13px] font-semibold">{item.title}</span>
                  <span className="mt-0.5 block text-[11px] text-[var(--tb-dim)]">
                    {item.author} · {item.videoCount} videos
                  </span>
                </span>
              </button>
            );
          }
          const video = normalizeVideo(item);
          if (!video) return null;
          return (
            <VideoCard
              key={video.videoId}
              video={video}
              instance={instance}
              onOpen={onOpenVideo}
              onOpenChannel={onOpenChannel}
            />
          );
        })}
      </div>

      {items.length > 0 && !done && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={loadMore} disabled={loading} className="tb-btn !h-9 !px-5">
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}