import { useEffect, useRef, useState } from "react";

// A drafting HUD: live pointer coordinates in the corner, and a crosshair dropped wherever the
// page is clicked. Decoration only, so it never takes a click or a hover. Pointer devices only.
export default function BlueprintHud() {
  const [pos, setPos] = useState(null);
  const [marks, setMarks] = useState([]);
  const seq = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const onMove = (event) => setPos({ x: Math.round(event.clientX), y: Math.round(event.clientY) });
    const onLeave = () => setPos(null);
    const onDown = (event) => {
      const id = ++seq.current;
      setMarks((prev) => [...prev.slice(-4), { id, x: event.clientX, y: event.clientY }]);
      setTimeout(() => setMarks((prev) => prev.filter((mark) => mark.id !== id)), 900);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <>
      {marks.map((mark) => (
        <span key={mark.id} className="bp-mark" style={{ left: mark.x, top: mark.y }} />
      ))}
      {pos && (
        <div className="bp-hud" aria-hidden="true">
          <span>x {String(pos.x).padStart(4, "0")}</span>
          <span>y {String(pos.y).padStart(4, "0")}</span>
        </div>
      )}
    </>
  );
}