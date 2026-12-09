import { useEffect, useRef } from "react";

// A neon line across the top that fills as the page is read. It writes a transform straight to
// the node, so scrolling never re-renders React.
export default function ScrollProgress() {
  const bar = useRef(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]" aria-hidden="true">
      <div
        ref={bar}
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, var(--neon-lime), var(--neon-cyan), var(--neon-magenta))",
        }}
        className="h-full origin-left"
      />
    </div>
  );
}