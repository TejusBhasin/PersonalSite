import { useRef, useState } from "react";

// The official video, mirrored on the Internet Archive so it plays straight from a file.
const VIDEO_SRC =
  "https://archive.org/download/Rick_Astley_-_Never_Gonna_Give_You_Up/%5BLow%20Quality%5D%20Rick%20Astley%20-%20Never%20Gonna%20Give%20You%20Up%20(Official%20Music%20Video).ia.mp4";

export default function AndGames() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");

  // Browsers require a real user gesture before a page can start audible media.
  // This requests the media element's full volume; it cannot change system volume
  // or override the device's volume limit.
  const startPlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    setError("");
    video.muted = false;
    video.volume = 1;

    try {
      await video.play();
      setPlaying(true);
    } catch {
      setPlaying(false);
      setError(
        "Playback was blocked or the video could not load. Check the device volume and try again."
      );
    }
  };

  const stopPlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setPlaying(false);
  };

  return (
    <main className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={VIDEO_SRC}
        loop
        playsInline
        preload="auto"
        className="h-full w-full object-contain"
        onEnded={() => setPlaying(false)}
      />

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
        <button
          type="button"
          onClick={playing ? stopPlayback : startPlayback}
          className="rounded-full bg-white px-6 py-3 text-sm font-bold text-black shadow-lg transition hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black"
        >
          {playing ? "Pause" : "Play with sound"}
        </button>
        {error && (
          <p role="alert" className="max-w-sm text-center text-sm text-white">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
