import { useEffect, useRef, useState } from "react";

// The official video, mirrored on the Internet Archive so it plays straight from a file.
const VIDEO_SRC =
  "https://archive.org/download/Rick_Astley_-_Never_Gonna_Give_You_Up/%5BLow%20Quality%5D%20Rick%20Astley%20-%20Never%20Gonna%20Give%20You%20Up%20(Official%20Music%20Video).ia.mp4";

export default function AndGames() {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Browsers refuse to start a video with sound until the visitor touches the page, so if the
    // unmuted start is blocked, fall back to a muted start and lift the mute on the first tap.
    video.play().catch(() => {
      video.muted = true;
      setMuted(true);
      video.play().catch(() => {});
    });

    const unmute = () => {
      video.muted = false;
      video.play().catch(() => {});
      setMuted(false);
    };

    window.addEventListener("pointerdown", unmute);
    window.addEventListener("keydown", unmute);
    return () => {
      window.removeEventListener("pointerdown", unmute);
      window.removeEventListener("keydown", unmute);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        loop
        playsInline
        muted={muted}
        preload="auto"
        className="h-full w-full object-contain"
      />
      {muted && (
        <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">
          Tap anywhere for sound
        </p>
      )}
    </div>
  );
}