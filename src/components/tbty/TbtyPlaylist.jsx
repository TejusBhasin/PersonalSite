import { Play } from "lucide-react";
import useTbtyData from "@/hooks/useTbtyData";
import { fmtDuration, normalizeVideo } from "@/lib/tbty/format";

export default function TbtyPlaylist({ playlistId, onOpenVideo, onOpenChannel }) {
  const { data, loading, error, instance, reload } = useTbtyData(`/api/v1/playlists/${playlistId}`);
  const videos = (data?.videos || []).map(normalizeVideo).filter(Boolean);

  if (loading && !data) {
    return (
      <div className="space-y-3">
        <div className="h-24 animate-pulse rounded-xl bg-[var(--tb-surface)]" />
        <div className="h-6 w-1/2 animate-pulse rounded bg-[var(--tb-surface)]" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="tb-card p-6 text-center">
        <p className="text-[13px] text-[var(--tb-muted)]">{error}</p>
        <button type="button" onClick={reload} className="tb-btn mt-3 !h-8 !text-[11.5px]">
          Try another instance
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div>
        <div className="overflow-hidden rounded-xl bg-[var(--tb-surface)]">
          {data.playlistThumbnail ? (
            <img src={data.playlistThumbnail} alt="" className="aspect-video w-full object-cover" />
          ) : (
            <div className="aspect-video w-full bg-[var(--tb-surface-2)]" />
          )}
        </div>
        <h1 className="mt-3 text-[17px] font-bold leading-snug">{data.title}</h1>
        <p className="mt-1 text-[12px] text-[var(--tb-dim)]">
          {[
            data.author ? (
              <button
                key="author"
                type="button"
                onClick={() => data.authorId && onOpenChannel(data.authorId)}
                className="font-semibold text-[var(--tb-muted)] hover:text-[var(--tb-text)]"
              >
                {data.author}
              </button>
            ) : null,
            `${data.videoCount ?? videos.length} videos`,
            data.viewCount ? `${data.viewCount} views` : "",
          ]
            .filter(Boolean)
            .reduce((acc, part, index) => (index ? [...acc, " · ", part] : [part]), [])}
        </p>

        <button
          type="button"
          onClick={() => videos[0] && onOpenVideo(videos[0].videoId)}
          disabled={videos.length === 0}
          className="tb-btn tb-btn-primary mt-3 !h-9 w-full !rounded-full"
        >
          <Play className="h-4 w-4 fill-current" />
          Play all
        </button>

        {data.description && (
          <p className="mt-3 whitespace-pre-line text-[12px] leading-relaxed text-[var(--tb-muted)]">
            {data.description}
          </p>
        )}
      </div>

      <div className="divide-y divide-[var(--tb-line)]">
        {videos.map((video, index) => (
          <button
            key={`${video.videoId}-${index}`}
            type="button"
            onClick={() => onOpenVideo(video.videoId)}
            className="flex w-full items-center gap-3 py-2.5 text-left"
          >
            <span className="w-5 shrink-0 text-center text-[11.5px] text-[var(--tb-dim)]">{index + 1}</span>
            <img
              src={video.thumbnail || (instance ? `${instance}/vi/${video.videoId}/mqdefault.jpg` : "")}
              alt=""
              loading="lazy"
              className="h-14 w-24 shrink-0 rounded-lg bg-[var(--tb-surface-2)] object-cover"
            />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 block text-[12.5px] font-semibold">{video.title}</span>
              <span className="mt-0.5 block truncate text-[11px] text-[var(--tb-dim)]">
                {[video.author, video.lengthSeconds ? fmtDuration(video.lengthSeconds) : ""]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
          </button>
        ))}
        {videos.length === 0 && <p className="py-6 text-[12.5px] text-[var(--tb-dim)]">This playlist is empty.</p>}
      </div>
    </div>
  );
}