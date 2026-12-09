import { useCallback, useEffect, useRef, useState } from "react";
import { getActiveInstance, tbtyFetch } from "@/lib/tbty/instances";
import { activeCue, parseVtt } from "@/lib/tbty/format";

// Playback is the instance's own progressive MP4 stream: it starts on the first click, needs no
// manifest fetch or extra library, and plays on every browser and phone. If a stream refuses to
// load, the next instance's copy of the same video is tried before showing an error.

const heightOf = (format) => {
  const match = String(format.qualityLabel || "").match(/(\d+)/);
  if (match) return Number(match[1]);
  return Number(format.itag) === 22 ? 720 : 360;
};

const pickProgressive = (video, instance) => {
  const formats = Array.isArray(video?.formatStreams) ? video.formatStreams : [];
  if (!formats.length) return "";
  const best = [...formats].sort((a, b) => heightOf(b) - heightOf(a))[0];
  const url = String(best?.url || "");
  if (!url) return "";
  if (url.startsWith("/") && instance && /^https?:\/\//.test(instance)) return `${instance}${url}`;
  return url;
};

export default function useTbtyPlayer({ video, instance, autoPlay = true }) {
  const videoRef = useRef(null);
  const cuesRef = useRef([]);
  const triedRef = useRef(false);
  const [status, setStatus] = useState("idle");
  const [src, setSrc] = useState("");
  const [error, setError] = useState("");
  const [streamInstance, setStreamInstance] = useState("");
  const [captions, setCaptions] = useState([]);
  const [caption, setCaption] = useState("");
  const [cue, setCue] = useState("");
  const [attempt, setAttempt] = useState(0);

  const videoId = video?.videoId || "";

  // A new video (or a retry) starts from a clean player.
  useEffect(() => {
    cuesRef.current = [];
    setCue("");
    setSrc("");
    setError("");
    setStatus(videoId ? "loading" : "idle");
  }, [videoId, attempt]);

  useEffect(() => {
    setCaptions(Array.isArray(video?.captions) ? video.captions : []);
    setCaption("");
  }, [videoId, video]);

  // The stream that comes with the video object is used straight away; after a dead stream
  // the next instance's copy is fetched instead.
  useEffect(() => {
    if (!videoId) return;
    const direct = triedRef.current ? "" : pickProgressive(video, instance);
    if (direct) {
      setSrc(prev => (prev === direct ? prev : direct));
      setStreamInstance(instance || "");
      setStatus("ready");
      setError("");
      return;
    }
    // No stream in this copy of the video: ask another instance for it.
    let cancelled = false;
    tbtyFetch(`/api/v1/videos/${videoId}`)
      .then((res) => {
        if (cancelled) return;
        const alt = pickProgressive(res.data, res.instance);
        if (!alt) {
          setStatus("error");
          setError("No instance would deliver this video right now. Switch instance and try again.");
          return;
        }
        setStreamInstance(res.instance);
        setSrc(alt);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
        setError("No instance would deliver this video right now. Switch instance and try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [videoId, attempt, video, instance]);

  // Attach the stream and start it. A dead stream hops to another instance once.
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !src) return undefined;

    el.src = src;
    if (autoPlay) {
      const play = el.play();
      if (play && typeof play.catch === "function") {
        play.catch(() => {
          // Autoplay blocked: the play button is right there.
        });
      }
    }

    const onError = () => {
      if (triedRef.current) {
        setStatus("error");
        setError("The stream stopped before it could play. Try again, or switch instance.");
        return;
      }
      triedRef.current = true;
      setStatus("loading");
      setSrc("");
      setAttempt((n) => n + 1);
    };
    const onLoaded = () => setStatus("ready");

    el.addEventListener("error", onError);
    el.addEventListener("loadeddata", onLoaded);
    return () => {
      el.removeEventListener("error", onError);
      el.removeEventListener("loadeddata", onLoaded);
      try {
        el.pause();
      } catch {
        // ignore
      }
    };
  }, [src, autoPlay]);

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

  const retry = useCallback(() => {
    triedRef.current = false;
    setAttempt((n) => n + 1);
  }, []);

  return {
    videoRef,
    status,
    mode: "progressive",
    src,
    error,
    streamInstance: streamInstance || instance || getActiveInstance(),
    qualities: [],
    quality: "auto",
    setQuality: () => {},
    captions,
    caption,
    setCaption,
    cue,
    retry,
  };
}