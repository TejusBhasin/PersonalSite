import { useState } from "react";
import { ExternalLink } from "lucide-react";
import useTbtyData from "@/hooks/useTbtyData";
import VideoCard from "@/components/tbty/VideoCard";
import { tbtyFetch } from "@/lib/tbty/instances";
import { fmtCount, listFrom, normalizeVideo, thumbUrl } from "@/lib/tbty/format";

const TABS = [
  { id: "videos", label: "Videos", path: "/videos" },
  { id: "shorts", label: "Shorts", path: "/shorts" },
  { id: "streams", label: "Live", path: "/streams" },
  { id: "playlists", label: "Playlists", path: "/playlists" },
  { id: "community", label: "Community", path: "/community" },
  { id: "about", label: "About", path: "" },
];

export default function TbtyChannel({ channelId, onOpenVideo, onOpenPlaylist }) {
  const [tab, setTab] = useState("videos");
  const info = useTbtyData(`/api/v1/channels/${channelId}`);
  const channel = info.data;
  const active = TABS.find((entry) => entry.id === tab) || TABS[0];

  return (
    <div>
      {info.loading && !channel && (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-xl bg-[var(--tb-surface)]" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-[var(--tb-surface)]" />
        </div>
      )}

      {info.error && !channel && (
        <div className="tb-card p-6 text-center">
          <p className="text-[13px] text-[var(--tb-muted)]">{info.error}</p>
          <button type="button" onClick={info.reload} className="tb-btn mt-3 !h-8 !text-[11.5px]">
            Try another instance
          </button>
        </div>
      )}

      {channel && (
        <div>
          {channel.authorBanners?.[0]?.url && (
            <img
              src={channel.authorBanners[0].url}
              alt=""
              className="h-28 w-full rounded-xl bg-[var(--tb-surface)] object-cover sm:h-40"
            />
          )}

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <img
              src={channel.authorThumbnails?.[2]?.url || channel.authorThumbnails?.[0]?.url || ""}
              alt=""
              className="h-16 w-16 rounded-full bg-[var(--tb-surface-2)] object-cover"
            />
            <div className="min-w-0">
              <h1 className="truncate text-[19px] font-bold">{channel.author}</h1>
              <p className="mt-0.5 text-[11.5px] text-[var(--tb-dim)]">
                {[
                  `${fmtCount(channel.subCount)} subscribers`,
                  channel.videoCount ? `${fmtCount(channel.videoCount)} videos` : "",
                  channel.totalViews ? `${fmtCount(channel.totalViews)} views` : "",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <a
              href={`https://www.youtube.com/channel/${channel.authorId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tb-btn ml-auto !h-8 !text-[11.5px]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              YouTube
            </a>
          </div>

          <div className="tb-scroll mt-4 flex gap-1 overflow-x-auto border-b border-[var(--tb-line)] pb-2">
            {TABS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setTab(entry.id)}
                className={`tb-chip ${tab === entry.id ? "on" : ""}`}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="mt-5">
            {tab === "about" ? (
              <div className="max-w-2xl space-y-3">
                <p className="whitespace-pre-line text-[13px] leading-relaxed text-[var(--tb-muted)]">
                  {channel.description || "No channel description."}
                </p>
                {channel.joined ? (
                  <p className="text-[11.5px] text-[var(--tb-dim)]">Joined {channel.joined}</p>
                ) : null}
              </div>
            ) : (
              <TbtyChannelTab
                key={`${channelId}-${tab}`}
                channelId={channelId}
                tab={active}
                instance={info.instance}
                onOpenVideo={onOpenVideo}
                onOpenPlaylist={onOpenPlaylist}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function TbtyChannelTab({ channelId, tab, instance, onOpenVideo, onOpenPlaylist }) {
  const [page, setPage] = useState(1);
  const [extra, setExtra] = useState([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const path = `/api/v1/channels/${channelId}${tab.path}`;
  const { data, loading, error, reload } = useTbtyData(path, { page: 1 });
  const first = tab.id === "playlists" ? data?.playlists || [] : listFrom(data);
  const items = [...first, ...extra];

  const loadMore = async () => {
    if (busy || done) return;
    setBusy(true);
    const next = page + 1;
    try {
      const res = await tbtyFetch(path, { page: next });
      const list = tab.id === "playlists" ? res.data?.playlists || [] : listFrom(res.data);
      if (list.length === 0) {
        setDone(true);
      } else {
        setExtra((prev) => [...prev, ...list]);
        setPage(next);
      }
    } catch {
      setDone(true);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="aspect-video animate-pulse rounded-xl bg-[var(--tb-surface)]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="tb-card p-6 text-center">
        <p className="text-[13px] text-[var(--tb-muted)]">{error}</p>
        <button type="button" onClick={reload} className="tb-btn mt-3 !h-8 !text-[11.5px]">
          Try again
        </button>
      </div>
    );
  }

  if (tab.id === "community") {
    if (items.length === 0) return <p className="text-[12.5px] text-[var(--tb-dim)]">No community posts.</p>;
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((post, index) => (
          <article key={index} className="tb-card p-4">
            <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-[var(--tb-muted)]">{post.content}</p>
            <p className="mt-2 text-[11px] text-[var(--tb-dim)]">
              {[post.publishedText, post.likeCount ? `${fmtCount(post.likeCount)} likes` : ""]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </article>
        ))}
      </div>
    );
  }

  if (tab.id === "playlists") {
    if (items.length === 0) return <p className="text-[12.5px] text-[var(--tb-dim)]">No playlists.</p>;
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((playlist) => (
          <button
            key={playlist.playlistId}
            type="button"
            onClick={() => onOpenPlaylist(playlist.playlistId)}
            className="tb-card flex gap-3 p-2.5 text-left transition-colors hover:border-[#3a3f48]"
          >
            <img
              src={playlist.playlistThumbnail || thumbUrl(playlist.videos?.[0]?.videoId || "", instance)}
              alt=""
              loading="lazy"
              className="h-16 w-28 shrink-0 rounded-lg bg-[var(--tb-surface-2)] object-cover"
            />
            <span className="min-w-0">
              <span className="line-clamp-2 block text-[12.5px] font-semibold">{playlist.title}</span>
              <span className="mt-1 block text-[11px] text-[var(--tb-dim)]">{playlist.videoCount} videos</span>
            </span>
          </button>
        ))}
      </div>
    );
  }

  const videos = items.map(normalizeVideo).filter(Boolean);
  if (videos.length === 0) return <p className="text-[12.5px] text-[var(--tb-dim)]">Nothing in this tab.</p>;

  return (
    <div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video.videoId} video={video} instance={instance} onOpen={onOpenVideo} />
        ))}
      </div>
      {!done && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={loadMore} disabled={busy} className="tb-btn !h-9 !px-5">
            {busy ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}