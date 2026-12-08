import { useState } from "react";
import { fmtDuration, fmtViews, thumbUrl } from "@/lib/tbty/format";

// One video tile, used by every grid and by the related list next to the player.
export default function VideoCard({ video, instance, onOpen, onOpenChannel, compact = false }) {
  const [src, setSrc] = useState(thumbUrl(video.videoId, instance));

  const picture = (
    <span className="relative block overflow-hidden rounded-xl bg-[var(--tb-surface-2)]">
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setSrc(`https://i.ytimg.com/vi/${video.videoId}/mqdefault.jpg`)}
        className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
      {video.lengthSeconds > 0 && <span className="tb-badge">{fmtDuration(video.lengthSeconds)}</span>}
      {video.live && (
        <span className="tb-badge !bg-[var(--tb-accent)] !text-white">LIVE</span>
      )}
    </span>
  );

  const text = (
    <span className="min-w-0 flex-1">
      <span className="line-clamp-2 block text-[13.5px] font-semibold leading-snug text-[var(--tb-text)]">
        {video.title}
      </span>
      {onOpenChannel && video.authorId ? (
        <button
          type="button"
          onClick={() => onOpenChannel(video.authorId)}
          className="mt-1 block truncate text-[12px] text-[var(--tb-muted)] hover:text-[var(--tb-text)]"
        >
          {video.author}
        </button>
      ) : (
        <span className="mt-1 block truncate text-[12px] text-[var(--tb-muted)]">{video.author}</span>
      )}
      <span className="mt-0.5 block truncate text-[11.5px] text-[var(--tb-dim)]">
        {[video.viewCount ? fmtViews(video.viewCount) : "", video.publishedText].filter(Boolean).join(" · ")}
      </span>
    </span>
  );

  if (compact) {
    return (
      <div className="group flex gap-2.5">
        <button type="button" onClick={() => onOpen(video.videoId)} className="w-[168px] shrink-0">
          {picture}
        </button>
        {text}
      </div>
    );
  }

  return (
    <div className="group">
      <button type="button" onClick={() => onOpen(video.videoId)} className="block w-full">
        {picture}
      </button>
      <div className="mt-2 flex gap-2">{text}</div>
    </div>
  );
}