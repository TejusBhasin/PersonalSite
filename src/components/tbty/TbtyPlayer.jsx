import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCw,
  Settings2,
  Subtitles,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import useTbtyPlayer from "@/hooks/useTbtyPlayer";
import TbtyMenu from "@/components/tbty/TbtyMenu";
import { fmtDuration } from "@/lib/tbty/format";

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const readNumber = (key, fallback) => {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

const storeNumber = (key, value) => {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // private mode
  }
};

// Player with its own control bar: seek, volume, speed, quality, subtitles, PiP, fullscreen.
export default function TbtyPlayer({ video, instance, poster }) {
  const {
    videoRef,
    status,
    error,
    qualities,
    quality,
    setQuality,
    captions,
    caption,
    setCaption,
    cue,
    retry,
  } = useTbtyPlayer({ video, instance });

  const shellRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => readNumber("tbty_volume", 1));
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(() => readNumber("tbty_speed", 1));
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return undefined;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setTime(el.currentTime || 0);
    const onDuration = () => setDuration(Number.isFinite(el.duration) ? el.duration : 0);
    el.addEventListener("play", onPlay);
    el.addEventListener("playing", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onPause);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("loadedmetadata", onDuration);
    el.addEventListener("durationchange", onDuration);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("playing", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onPause);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("loadedmetadata", onDuration);
      el.removeEventListener("durationchange", onDuration);
    };
  }, [videoRef]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.volume = Math.min(1, Math.max(0, volume));
    el.muted = muted;
    el.playbackRate = speed;
  }, [volume, muted, speed, status, playing, videoRef]);

  useEffect(() => storeNumber("tbty_volume", volume), [volume]);
  useEffect(() => storeNumber("tbty_speed", speed), [speed]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }, [videoRef]);

  const seekTo = useCallback((value) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = Number(value) || 0;
    setTime(Number(value) || 0);
  }, [videoRef]);

  const toggleFullscreen = useCallback(async () => {
    const node = shellRef.current;
    if (!node) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await node.requestFullscreen();
    } catch {
      // the browser refused fullscreen on this element
    }
  }, []);

  const togglePip = useCallback(async () => {
    const el = videoRef.current;
    if (!el) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await el.requestPictureInPicture();
    } catch {
      // picture-in-picture not available here
    }
  }, [videoRef]);

  const onKeyDown = (event) => {
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const el = videoRef.current;
    if (!el) return;
    if (event.key === " " || event.key.toLowerCase() === "k") {
      event.preventDefault();
      togglePlay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      seekTo(Math.min((el.currentTime || 0) + 5, el.duration || 0));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      seekTo(Math.max((el.currentTime || 0) - 5, 0));
    } else if (event.key.toLowerCase() === "m") {
      setMuted((value) => !value);
    } else if (event.key.toLowerCase() === "f") {
      toggleFullscreen();
    } else if (event.key.toLowerCase() === "c") {
      setCaption(caption ? "" : captions[0]?.url || "");
    }
  };

  const progress = duration ? Math.min(100, (time / duration) * 100) : 0;
  const volumePct = muted ? 0 : Math.round(volume * 100);
  const currentCaption = captions.find((entry) => entry.url === caption);
  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      ref={shellRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="group relative aspect-video w-full overflow-hidden rounded-xl bg-black outline-none ring-offset-0 focus-visible:ring-1 focus-visible:ring-[var(--tb-accent)]"
    >
      <video
        ref={videoRef}
        poster={poster}
        playsInline
        onClick={togglePlay}
        className="h-full w-full cursor-pointer bg-black"
      />

      {cue && <div className="tb-cue">{cue}</div>}

      {status === "loading" && (
        <div className="absolute inset-0 flex items-center justify-center gap-2.5 bg-black/60 text-[12.5px] text-[var(--tb-muted)]">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#3a3f48] border-t-[var(--tb-accent)]" />
          Finding a working instance…
        </div>
      )}

      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center">
          <AlertTriangle className="h-5 w-5 text-[var(--tb-accent)]" />
          <p className="max-w-sm text-[12.5px] leading-relaxed text-[var(--tb-muted)]">{error}</p>
          <button type="button" onClick={retry} className="tb-btn !h-8 !text-[11.5px]">
            <RotateCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      )}

      {status === "ready" && !playing && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center"
          aria-label="Play"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>
        </button>
      )}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2 pt-10">
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(time, duration || 0)}
          onChange={(event) => seekTo(event.target.value)}
          className="tb-range w-full"
          style={{ background: `linear-gradient(to right, var(--tb-accent) ${progress}%, #3a3f48 ${progress}%)` }}
          aria-label="Seek"
        />

        <div className="mt-1.5 flex items-center gap-1 text-white">
          <button type="button" onClick={togglePlay} className="rounded p-1.5 hover:bg-white/10" aria-label="Play or pause">
            {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          </button>

          <div className="group/vol flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMuted((value) => !value)}
              className="rounded p-1.5 hover:bg-white/10"
              aria-label="Mute"
            >
              <VolumeIcon className="h-4 w-4" />
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={muted ? 0 : volume}
              onChange={(event) => {
                const next = Number(event.target.value);
                setVolume(next);
                setMuted(next === 0);
              }}
              className="tb-range w-0 opacity-0 transition-all duration-200 group-hover/vol:w-16 group-hover/vol:opacity-100 sm:w-14 sm:opacity-100"
              style={{ background: `linear-gradient(to right, #fff ${volumePct}%, #3a3f48 ${volumePct}%)` }}
              aria-label="Volume"
            />
          </div>

          <span className="ml-1 select-none font-mono text-[11px] text-white/85">
            {fmtDuration(time)} / {fmtDuration(duration)}
          </span>

          <div className="ml-auto flex items-center gap-0.5">
            {captions.length > 0 && (
              <TbtyMenu label={<Subtitles className="h-4 w-4" />} title="Subtitles">
                {(close) => (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setCaption("");
                        close();
                      }}
                      className={`tb-menu-item ${!caption ? "on" : ""}`}
                    >
                      Off
                    </button>
                    {captions.map((entry) => (
                      <button
                        key={entry.url}
                        type="button"
                        onClick={() => {
                          setCaption(entry.url);
                          close();
                        }}
                        className={`tb-menu-item ${caption === entry.url ? "on" : ""}`}
                      >
                        {entry.label || entry.language_code}
                      </button>
                    ))}
                  </>
                )}
              </TbtyMenu>
            )}

            <TbtyMenu label={`${speed}×`} title="Playback speed">
              {(close) => (
                <>
                  {SPEEDS.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => {
                        setSpeed(rate);
                        close();
                      }}
                      className={`tb-menu-item ${speed === rate ? "on" : ""}`}
                    >
                      {rate}×
                    </button>
                  ))}
                </>
              )}
            </TbtyMenu>

            {qualities.length > 0 && (
              <TbtyMenu label={<Settings2 className="h-4 w-4" />} title="Quality">
                {(close) => (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setQuality("auto");
                        close();
                      }}
                      className={`tb-menu-item ${quality === "auto" ? "on" : ""}`}
                    >
                      Auto
                    </button>
                    {qualities.map((entry) => (
                      <button
                        key={entry.index}
                        type="button"
                        onClick={() => {
                          setQuality(entry.index);
                          close();
                        }}
                        className={`tb-menu-item ${quality === entry.index ? "on" : ""}`}
                      >
                        {entry.height}p
                      </button>
                    ))}
                  </>
                )}
              </TbtyMenu>
            )}

            <button type="button" onClick={togglePip} className="rounded p-1.5 hover:bg-white/10" aria-label="Picture in picture">
              <PictureInPicture2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded p-1.5 hover:bg-white/10"
              aria-label="Fullscreen"
            >
              {fullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {currentCaption && (
        <span className="pointer-events-none absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/80">
          CC · {currentCaption.label || currentCaption.language_code}
        </span>
      )}
    </div>
  );
}