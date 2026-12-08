import { useState } from "react";
import useTbtyData from "@/hooks/useTbtyData";
import VideoCard from "@/components/tbty/VideoCard";
import { listFrom, normalizeVideo } from "@/lib/tbty/format";

const REGIONS = [
  { id: "US", label: "United States" },
  { id: "GB", label: "United Kingdom" },
  { id: "CA", label: "Canada" },
  { id: "IN", label: "India" },
  { id: "DE", label: "Germany" },
  { id: "JP", label: "Japan" },
];
const CATEGORIES = ["Default", "Music", "Gaming", "Movies"];

export default function TbtyFeed({ mode, onOpenVideo, onOpenChannel }) {
  const [category, setCategory] = useState("Default");
  const [region, setRegion] = useState("US");

  const trending = mode === "trending";
  const path = trending ? "/api/v1/trending" : "/api/v1/popular";
  const params = trending ? { type: category, region } : { region };
  const { data, loading, error, instance, reload } = useTbtyData(path, params);
  const videos = listFrom(data).map(normalizeVideo).filter(Boolean);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <h1 className="mr-1 text-[17px] font-semibold">{trending ? "Trending" : "Popular"}</h1>
        {trending &&
          CATEGORIES.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setCategory(option)}
              className={`tb-chip ${category === option ? "on" : ""}`}
            >
              {option}
            </button>
          ))}
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          className="tb-select ml-auto"
          aria-label="Region"
        >
          {REGIONS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {loading && videos.length === 0 && (
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="space-y-2">
              <div className="aspect-video animate-pulse rounded-xl bg-[var(--tb-surface)]" />
              <div className="h-3.5 w-4/5 animate-pulse rounded bg-[var(--tb-surface)]" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--tb-surface)]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="tb-card p-8 text-center">
          <p className="text-[13px] text-[var(--tb-muted)]">{error}</p>
          <button type="button" onClick={reload} className="tb-btn mt-3 !h-8 !text-[11.5px]">
            Try another instance
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard
            key={video.videoId}
            video={video}
            instance={instance}
            onOpen={onOpenVideo}
            onOpenChannel={onOpenChannel}
          />
        ))}
      </div>
    </div>
  );
}