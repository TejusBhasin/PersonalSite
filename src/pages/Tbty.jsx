import { useEffect, useState } from "react";
import TbtyHeader from "@/components/tbty/TbtyHeader";
import TbtySidebar from "@/components/tbty/TbtySidebar";
import TbtyFeed from "@/components/tbty/TbtyFeed";
import TbtySearch from "@/components/tbty/TbtySearch";
import TbtyWatch from "@/components/tbty/TbtyWatch";
import TbtyChannel from "@/components/tbty/TbtyChannel";
import TbtyPlaylist from "@/components/tbty/TbtyPlaylist";
import VideoCard from "@/components/tbty/VideoCard";
import useInvidiousPrefs from "@/hooks/useInvidiousPrefs";
import { getActiveInstance, rotateInstance, subscribeInstance } from "@/lib/tbty/instances";

// One page for all video: search, watch, channels, playlists, comments and history,
// served by public Invidious instances that are picked at random and swapped when one fails.
export default function Tbty() {
  const [view, setView] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("v");
    return id ? { name: "watch", id } : { name: "home" };
  });
  const [query, setQuery] = useState("");
  const [instance, setInstance] = useState(() => getActiveInstance());
  const [epoch, setEpoch] = useState(0);
  const { prefs, recordWatch, toggleLike, addRecentSearch, clearHistory } = useInvidiousPrefs();

  useEffect(() => subscribeInstance(setInstance), []);

  // Keep this page out of search engines.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  const syncUrl = (videoId) => {
    const next = videoId ? `/tbty?v=${encodeURIComponent(videoId)}` : "/tbty";
    window.history.replaceState(null, "", next);
  };

  const openVideo = (videoId) => {
    setView({ name: "watch", id: videoId });
    syncUrl(videoId);
    window.scrollTo({ top: 0 });
  };

  const openChannel = (channelId) => {
    setView({ name: "channel", id: channelId });
    syncUrl("");
    window.scrollTo({ top: 0 });
  };

  const openPlaylist = (playlistId) => {
    setView({ name: "playlist", id: playlistId });
    syncUrl("");
    window.scrollTo({ top: 0 });
  };

  const navigate = (name) => {
    setView({ name });
    syncUrl("");
    window.scrollTo({ top: 0 });
  };

  const search = (text) => {
    const value = String(text || "").trim();
    if (!value) return;
    addRecentSearch(value);
    setView({ name: "search", q: value });
    syncUrl("");
    window.scrollTo({ top: 0 });
  };

  const rotate = () => {
    rotateInstance();
    setInstance("");
    setEpoch((value) => value + 1);
  };

  const likedIds = (prefs.liked || []).map((item) => item.videoId);
  const saved = view.name === "history" ? prefs.history || [] : prefs.liked || [];

  const renderSaved = () => (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-[17px] font-semibold">{view.name === "history" ? "History" : "Liked videos"}</h1>
        {view.name === "history" && saved.length > 0 && (
          <button type="button" onClick={clearHistory} className="tb-btn !h-8 !text-[11.5px]">
            Clear history
          </button>
        )}
      </div>
      {saved.length === 0 ? (
        <p className="py-10 text-center text-[13px] text-[var(--tb-dim)]">
          {view.name === "history" ? "Nothing watched yet." : "Nothing liked yet."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {saved.map((item) => (
            <VideoCard
              key={item.videoId}
              video={{ ...item, viewCount: 0, publishedText: "" }}
              instance={instance}
              onOpen={openVideo}
            />
          ))}
        </div>
      )}
    </div>
  );

  const renderView = () => {
    if (view.name === "watch") {
      return (
        <TbtyWatch
          videoId={view.id}
          onOpenVideo={openVideo}
          onOpenChannel={openChannel}
          onWatched={recordWatch}
          likedIds={likedIds}
          onToggleLike={toggleLike}
        />
      );
    }
    if (view.name === "search") {
      return (
        <TbtySearch
          query={view.q}
          onOpenVideo={openVideo}
          onOpenChannel={openChannel}
          onOpenPlaylist={openPlaylist}
        />
      );
    }
    if (view.name === "channel") {
      return <TbtyChannel channelId={view.id} onOpenVideo={openVideo} onOpenPlaylist={openPlaylist} />;
    }
    if (view.name === "playlist") {
      return <TbtyPlaylist playlistId={view.id} onOpenVideo={openVideo} onOpenChannel={openChannel} />;
    }
    if (view.name === "history" || view.name === "liked") return renderSaved();
    if (view.name === "popular") {
      return <TbtyFeed mode="popular" onOpenVideo={openVideo} onOpenChannel={openChannel} />;
    }
    return <TbtyFeed mode="trending" onOpenVideo={openVideo} onOpenChannel={openChannel} />;
  };

  const activeNav = ["watch", "search"].includes(view.name) ? "" : view.name;

  return (
    <div className="tbty">
      <TbtyHeader
        query={query}
        onQuery={setQuery}
        onSearch={search}
        instance={instance}
        onRotate={rotate}
        onHome={() => navigate("home")}
      />
      <div className="flex flex-col lg:flex-row">
        <TbtySidebar view={activeNav} onNavigate={navigate} instance={instance} onRotate={rotate} />
        <main className="min-w-0 flex-1">
          <div key={epoch} className="mx-auto w-full max-w-[1500px] px-3 py-4 sm:px-5 sm:py-6">
            {renderView()}
          </div>
        </main>
      </div>
    </div>
  );
}