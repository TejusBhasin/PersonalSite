import { useEffect } from "react";

const BLOCKED_COMBOS = new Set(["c", "x", "v", "p", "s", "u", "a"]);

// The guard protects the published pages. Typing surfaces (the SCADman code workspace, the
// assistant box, any input on the site) are exempt: blocking the clipboard there stops the
// user pasting their own code into their own editor, which protects nothing.
function isTypingSurface(target) {
  const element = target instanceof Element ? target : null;
  if (!element) return false;
  return Boolean(
    element.closest(".scadman") ||
      element.closest("input, textarea, select, [contenteditable='true']")
  );
}

export default function ContentGuard() {
  useEffect(() => {
    const block = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const onContextMenu = (e) => {
      if (isTypingSurface(e.target)) return;
      block(e);
    };
    const onCopyCut = (e) => {
      if (isTypingSurface(e.target)) return;
      block(e);
    };
    const onDragStart = (e) => block(e);

    const onKeyDown = (e) => {
      if (isTypingSurface(e.target)) return;
      if ((e.ctrlKey || e.metaKey) && BLOCKED_COMBOS.has((e.key || "").toLowerCase())) {
        block(e);
      }
      if (e.key === "PrintScreen" || e.code === "PrintScreen") {
        // Overwrite the clipboard so the captured shot can't be pasted.
        try { navigator.clipboard?.writeText(""); } catch { /* no clipboard access */ }
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("copy", onCopyCut);
    document.addEventListener("cut", onCopyCut);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("keydown", onKeyDown, true);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("copy", onCopyCut);
      document.removeEventListener("cut", onCopyCut);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}