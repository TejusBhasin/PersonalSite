import { useEffect, useRef, useState } from "react";

// The official video, mirrored on the Internet Archive so it plays straight from a file.
const VIDEO_SRC =
  "https://archive.org/download/Rick_Astley_-_Never_Gonna_Give_You_Up/%5BLow%20Quality%5D%20Rick%20Astley%20-%20Never%20Gonna%20Give%20You%20Up%20(Official%20Music%20Video).ia.mp4";

export default function AndGames() {
  const videoRef = useRef(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const autoplay = async () => {
      // Try audible autoplay first. The browser may allow it depending on
      // its autoplay policy and the visitor's settings.
      video.volume = 1;
      video.muted = false;

      try {
        await video.play();
        if (!cancelled) setStatus("");
      } catch {
        // If audible autoplay is blocked, still start the video silently.
        if (cancelled) return;
        video.muted = true;
        try {
          await video.play();
          if (!cancelled) {
            setStatus("Video is playing muted because the browser blocked autoplay with sound.");
          }
        } catch {
          if (!cancelled) {
            setStatus("Your browser blocked autoplay. Use the browser's site playback controls to start the video.");
          }
        }
      }
    };

    autoplay();

    return () => {
      cancelled = true;
      video.pause();
    };
  }, []);

  return (
    <main className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        loop
        playsInline
        autoPlay
        preload="auto"
        className="h-full w-full object-contain"
      />
      {status && (
        <p
          role="status"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded bg-black/70 px-4 py-2 text-center text-sm text-white"
        >
          {status}
        </p>
      )}
    </main>
  );
}
