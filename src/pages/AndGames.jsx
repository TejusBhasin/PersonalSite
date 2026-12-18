import { useEffect, useRef, useState } from "react";

// The official video, mirrored on the Internet Archive so it plays straight from a file.
const VIDEO_SRC =
  "https://archive.org/download/Rick_Astley_-_Never_Gonna_Give_You_Up/%5BLow%20Quality%5D%20Rick%20Astley%20-%20Never%20Gonna%20Give%20You%20Up%20(Official%20Music%20Video).ia.mp4";

export default function AndGames() {
  const videoRef = useRef(null);
  const [showAudioPrompt, setShowAudioPrompt] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;

    const autoplay = async () => {
      // Try audible autoplay first.
      video.volume = 1;
      video.muted = false;

      try {
        await video.play();
        if (!cancelled) setShowAudioPrompt(video.muted || video.volume === 0);
      } catch {
        // Keep the video playing even when audible autoplay is blocked.
        if (cancelled) return;
        video.muted = true;
        try {
          await video.play();
          if (!cancelled) setShowAudioPrompt(true);
        } catch {
          // If even video autoplay is blocked, the prompt remains available.
          if (!cancelled) setShowAudioPrompt(true);
        }
      }
    };

    autoplay();

    return () => {
      cancelled = true;
      video.pause();
    };
  }, []);

  const enableAudio = async () => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = 1;
    video.muted = false;

    try {
      await video.play();
      setShowAudioPrompt(video.muted || video.volume === 0);
    } catch {
      setShowAudioPrompt(true);
    }
  };

  return (
    <main
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
      onClick={showAudioPrompt ? enableAudio : undefined}
    >
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        loop
        playsInline
        autoPlay
        preload="auto"
        className="h-full w-full object-contain"
      />
      {showAudioPrompt && (
        <p
          role="status"
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded bg-black/70 px-4 py-2 text-center text-sm text-white"
        >
          Tap the screen for audio
        </p>
      )}
    </main>
  );
}
