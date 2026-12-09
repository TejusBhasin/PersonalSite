// The interface typeface is a per-device choice. The default is the device's own system
// font, so a first visit downloads no font at all; picking another family loads it on demand
// from Google Fonts and writes it onto the two root font tokens, so every page follows it.

const SYSTEM_STACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

export const TYPEFACES = [
  {
    id: "system",
    label: "System",
    stack: SYSTEM_STACK,
  },
  {
    id: "montserrat",
    label: "Montserrat",
    stack: "'Montserrat', system-ui, sans-serif",
    google: "Montserrat:wght@400;500;600;700;800",
  },
  {
    id: "inter",
    label: "Inter",
    stack: "'Inter', system-ui, sans-serif",
    google: "Inter:wght@400;500;600;700",
  },
  {
    id: "space-grotesk",
    label: "Space Grotesk",
    stack: "'Space Grotesk', system-ui, sans-serif",
    google: "Space+Grotesk:wght@400;500;600;700",
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    stack: "'DM Sans', system-ui, sans-serif",
    google: "DM+Sans:wght@400;500;600;700",
  },
  {
    id: "manrope",
    label: "Manrope",
    stack: "'Manrope', system-ui, sans-serif",
    google: "Manrope:wght@400;500;600;700;800",
  },
  {
    id: "plex",
    label: "IBM Plex Sans",
    stack: "'IBM Plex Sans', system-ui, sans-serif",
    google: "IBM+Plex+Sans:wght@400;500;600;700",
  },
  {
    id: "serif",
    label: "Source Serif",
    stack: "'Source Serif 4', Georgia, serif",
    google: "Source+Serif+4:wght@400;600;700",
  },
  {
    id: "mono",
    label: "JetBrains Mono",
    stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    google: "JetBrains+Mono:wght@400;500;700",
  },
];

const STORAGE_KEY = "app:typeface";
const DEFAULT_ID = "system";

export function getStoredTypeface() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return TYPEFACES.some((face) => face.id === saved) ? saved : DEFAULT_ID;
  } catch {
    return DEFAULT_ID;
  }
}

function ensureStylesheet(face) {
  if (!face.google) return;
  const id = `typeface-${face.id}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${face.google}&display=swap`;
  document.head.appendChild(link);
}

export function applyTypeface(id) {
  const face = TYPEFACES.find((entry) => entry.id === id) || TYPEFACES[0];
  ensureStylesheet(face);
  const root = document.documentElement;
  root.style.setProperty("--font-body", face.stack);
  root.style.setProperty("--font-heading", face.stack);
  root.style.setProperty("--font-display", face.stack);
  try {
    window.localStorage.setItem(STORAGE_KEY, face.id);
  } catch {
    // storage blocked: the choice applies until the page is reloaded
  }
  return face;
}