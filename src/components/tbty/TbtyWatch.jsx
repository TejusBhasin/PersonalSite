import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Share2, ThumbsUp } from "lucide-react";
import useTbtyData from "@/hooks/useTbtyData";
import TbtyPlayer from "@/components/tbty/TbtyPlayer";
import TbtyComments from "@/components/tbty/TbtyComments";
import VideoCard from "@/components/tbty/VideoCard";
import { fmtCount, fmtViews, normalizeVideo } from "@/lib/tbty/format";

export default function TbtyWatch({ videoId, onOpenVideo, onOpenChannel, onWatched, likedIds = [], onToggleLike }) {
  const { data, loading, error, instance, reload } = useTbtyData(`/api/v1/videos/${videoId}`);
  const [expanded, setExpanded] = useState(false);

  const video = data;
  const related = (video?.recommendedVideos || []).map(normalizeVideo).filter(Boolean);
  const liked = Boolean(video && likedIds.includes(video.videoId));

  useEffect(() => {
    setExpanded(false);
  }, [videoId]);

  useEffect(() => {
    if (video?.videoId && onWatched) onWatched(video);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video?.videoId]);

  if (loading && !video) {
    return (
      <div className="space-y-4">
        <div className="aspect-video w-full animate-pulse rounded-xl bg-[var(--tb-surface)]" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--tb-surface)]" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--tb-surface)]" />
      </div>
    );
  }

  if (error && !video) {
    return (
      <div className="tb-card p-6 text-center">
        <p className="text-[13px] text-[var(--tb-muted)]">{error}</p>
        <button type="button" onClick={reload} className="tb-btn mt-3 !h-8 !text-[11.5px]">
          Try another instance
        </button>
      </div>
    );
  }

  if (!video) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        <TbtyPlayer video={video} instance={instance} poster={video.videoThumbnails?.[0]?.url} />

        <h1 className="mt-3 text-[17px] font-semibold leading-snug sm:text-[19px]">{video.title}</h1>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => video.authorId && onOpenChannel(video.authorId)}
            className="flex items-center gap-2.5 rounded-full border border-[var(--tb-line)] bg-[var(--tb-surface)] py-1.5 pl-1.5 pr-4 text-left"
          >
            <img
              src={video.authorThumbnails?.[1]?.url || video.authorThumbnails?.[0]?.url || ""}
              alt=""
              className="h-8 w-8 rounded-full bg-[var(--tb-surface-2)] object-cover"
            />
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] font-semibold">{video.author}</span>
              <span className="block text-[10.5px] text-[var(--tb-dim)]">
                {video.subCountText || `${fmtCount(video.subCount)} subscribers`}
              </span>
            </span>
          </button>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onToggleLike && onToggleLike(video)}
              className={`tb-btn !h-9 !rounded-full !px-3.5 ${liked ? "!border-[var(--tb-accent)] !text-[var(--tb-accent)]" : ""}`}
            >
              <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
              {video.likeCount ? fmtCount(video.likeCount) : "Like"}
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard
                  ?.writeText(`${window.location.origin}/tbty?v=${video.videoId}`)
                  .catch(() => {});
              }}
              className="tb-btn !h-9 !rounded-full !px-3.5"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <a
              href={`https://youtu.be/${video.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tb-btn !h-9 !rounded-full !px-3"
              title="Open on YouTube"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-[var(--tb-surface)] p-3">
          <p className="text-[11.5px] font-semibold text-[var(--tb-text)]">
            {[fmtViews(video.viewCount), video.publishedText].filter(Boolean).join(" · ")}
          </p>
          {video.description && (
            <>
              <p
                className={`mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-[var(--tb-muted)] ${
                  expanded ? "" : "line-clamp-3"
                }`}
              >
                {video.description}
              </p>
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] font-semibold text-[var(--tb-text)]"
              >
                {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {expanded ? "Show less" : "Show more"}
              </button>
            </>
          )}
        </div>

        <TbtyComments videoId={video.videoId} onOpenChannel={onOpenChannel} />
      </div>

      <aside className="min-w-0">
        <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--tb-dim)]">
          Up next
        </h2>
        <div className="space-y-3">
          {related.map((item) => (
            <VideoCard
              key={item.videoId}
              video={item}
              instance={instance}
              compact
              onOpen={onOpenVideo}
              onOpenChannel={onOpenChannel}
            />
          ))}
          {related.length === 0 && (
            <p className="text-[12px] text-[var(--tb-dim)]">No related videos were returned.</p>
          )}
        </div>
      </aside>
    </div>
  );
}