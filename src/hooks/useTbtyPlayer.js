import { useCallback, useEffect, useRef, useState } from "react";
import dashjs from "dashjs";
import { getActiveInstance, probeDash, tbtyFetch } from "@/lib/tbty/instances";
import { activeCue, parseVtt } from "@/lib/tbty/format";

// Player engine for /tbty. It plays the instance's own proxied DASH manifest when one is
// available (that is what gives 1080p+ and the separate audio track), and falls back to a
// progressive MP4 stream from the video object when DASH is refused. If the stream dies
// mid-playback it drops to progressive instead of stopping on an error screen.

const pickProgressive = (video) => {
  const formats = Array.isArray(video?.formatStreams) ? video.formatStreams : [];
  if (!formats.length) return "";
  const height = (format) => {
    const match = String(format.qualityLabel || "").match(/(\d+)/);
    if (match) return Number(match[1]);
    return Number(format.itag) === 22 ? 720 : 360;
  };
  return [...formats].sort((a, b) => height(b) - height(a))[0]?.url || "";
};

export default function useTbtyPlayer({ video, instance, autoPlay = true }) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const cuesRef = useRef([]);
  const [status, setStatus] = useState("idle");
  const [mode, setMode] = useState("");
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");
  const [streamInstance, setStreamInstance] = useState("");
  const [qualities, setQualities] = useState([]);
  const [quality, setQualityState] = useState("auto");
  const [captions, setCaptions] = useState([]);
  const [caption, setCaption] = useState("");
  const [cue, setCue] = useState("");
  const [attempt, setAttempt] = useState(0);

  const videoId = video?.videoId || "";

  const teardown = useCallback(() => {
    const player = playerRef.current;
    if (player) {
      try {
        player.reset();
      } catch {
        // already disposed
      }
      playerRef.current = null;
    }
    const el = videoRef.current;
    if (el) {
      try {
        el.pause();
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    teardown();
    cuesRef.current = [];
    setCue("");
    setSrc("");
    setMode("");
    setError("");
    setQualities([]);
    setQualityState("auto");
    setStatus(videoId ? "loading" : "idle");
  }, [videoId, attempt, teardown]);

  useEffect(() => {
    setCaptions(Array.isArray(video?.captions) ? video.captions : []);
    setCaption("");
  }, [videoId, video]);

  // Resolve a playable source: DASH first, then progressive, then another instance.
  useEffect(() => {
    if (!videoId) return undefined;
    let cancelled = false;
    (async () => {
      const base = instance || getActiveInstance();
      const manifest = await probeDash(base, videoId);
      if (cancelled) return;
      if (manifest) {
        setSrc(manifest);
        setMode("dash");
        setStreamInstance(base);
        setStatus("ready");
        return;
      }
      const progressive = pickProgressive(video);
      if (progressive) {
        setSrc(progressive);
        setMode("progressive");
        setStreamInstance(base);
        setStatus("ready");
        return;
      }
      try {
        const res = await tbtyFetch(`/api/v1/videos/${videoId}`);
        if (cancelled) return;
        const alt = pickProgressive(res.data);
        if (alt) {
          setSrc(alt);
          setMode("progressive");
          setStreamInstance(res.instance);
          setStatus("ready");
          return;
        }
      } catch {
        // fall through to the error state below
      }
      if (cancelled) return;
      setStatus("error");
      setError("No instance would deliver this video right now. Try again, or switch instance.");
    })();
    return () => {
      cancelled = true;
    };
  }, [videoId, attempt, instance, video]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !src) return undefined;

    if (mode === "dash") {
      const player = dashjs.MediaPlayer().create();
      playerRef.current = player;
      const collect = () => {
        const list = player.getBitrateInfoListFor("video") || [];
        const mapped = list
          .filter((entry) => entry && entry.height)
          .map((entry) => ({ index: entry.qualityIndex, height: entry.height }))
          .sort((a, b) => b.height - a.height);
        if (mapped.length) setQualities(mapped);
      };
      player.on(dashjs.MediaPlayer.events.STREAM_INITIALIZED, collect);
      player.on(dashjs.MediaPlayer.events.ERROR, () => {
        const progressive = pickProgressive(video);
        if (progressive) {
          setMode("progressive");
          setSrc(progressive);
        } else {
          setStatus("error");
          setError("The stream stopped before it could play.");
        }
      });
      player.initialize(el, src, autoPlay);
      return () => {
        try {
          player.reset();
        } catch {
          // already disposed
        }
        if (playerRef.current === player) playerRef.current = null;
      };
    }

    el.src = src;
    if (autoPlay) {
      el.play().catch(() => {
        // Autoplay blocked: the play button is right there.
      });
    }
    return () => {
      try {
        el.pause();
      } catch {
        // ignore
      }
    };
  }, [src, mode, autoPlay, video]);

  useEffect(() => {
    if (!caption) {
      cuesRef.current = [];
      setCue("");
      return undefined;
    }
    let cancelled = false;
    const [path, query] = caption.split("?");
    const params = Object.fromEntries(new URLSearchParams(query || ""));
    tbtyFetch(path, params, { text: true })
      .then((res) => {
        if (cancelled) return;
        cuesRef.current = parseVtt(res.text);
        setCue("");
      })
      .catch(() => {
        if (!cancelled) cuesRef.current = [];
      });
    return () => {
      cancelled = true;
    };
  }, [caption]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return undefined;
    const onTime = () => setCue(activeCue(cuesRef.current, el.currentTime));
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("seeked", onTime);
    return () => {
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("seeked", onTime);
    };
  }, []);

  const setQuality = useCallback((value) => {
    setQualityState(value);
    const player = playerRef.current;
    if (!player) return;
    try {
      if (value === "auto") {
        player.updateSettings({ streaming: { abr: { autoSwitchBitrate: { video: true } } } });
      } else {
        player.updateSettings({ streaming: { abr: { autoSwitchBitrate: { video: false } } } });
        player.setQualityFor("video", Number(value));
      }
    } catch {
      // the instance refused the switch: stay on the current quality
    }
  }, []);

  return {
    videoRef,
    status,
    mode,
    src,
    error,
    streamInstance,
    qualities,
    quality,
    setQuality,
    captions,
    caption,
    setCaption,
    cue,
    retry: () => setAttempt((n) => n + 1),
  };
}