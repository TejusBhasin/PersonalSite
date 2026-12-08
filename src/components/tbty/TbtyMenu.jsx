import { useEffect, useRef, useState } from "react";

// Small dropdown used for playback speed, quality and subtitles.
export default function TbtyMenu({ label, title, children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={title}
        className={`tb-btn tb-btn-ghost !h-8 !px-2 text-[11.5px] font-bold ${open ? "!text-[var(--tb-text)]" : ""}`}
      >
        {label}
      </button>
      {open && <div className="tb-menu">{children(() => setOpen(false))}</div>}
    </div>
  );
}