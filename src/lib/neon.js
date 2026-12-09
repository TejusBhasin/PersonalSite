// Neon accent system. The colours themselves live in index.css as CSS variables so they can
// shift between light and dark; these are the class names that pick one of them. Tailwind only
// keeps class names it can see as literal strings, so every name is spelled out here.

export const FEED_COLORS = [
  { value: "lime", label: "Lime", border: "neon-1", text: "tneon-1", dot: "bgneon-1" },
  { value: "cyan", label: "Cyan", border: "neon-2", text: "tneon-2", dot: "bgneon-2" },
  { value: "magenta", label: "Magenta", border: "neon-3", text: "tneon-3", dot: "bgneon-3" },
  { value: "orange", label: "Orange", border: "neon-4", text: "tneon-4", dot: "bgneon-4" },
  { value: "violet", label: "Violet", border: "neon-5", text: "tneon-5", dot: "bgneon-5" },
  { value: "blue", label: "Blue", border: "neon-6", text: "tneon-6", dot: "bgneon-6" },
];

const BY_KEY = FEED_COLORS.reduce((map, entry) => ({ ...map, [entry.value]: entry }), {});

export const NEON_BORDER = FEED_COLORS.map((entry) => entry.border);
export const NEON_TEXT = FEED_COLORS.map((entry) => entry.text);

// One colour per card, rotating, so neighbouring borders are always different.
export function neonAt(index) {
  return NEON_BORDER[index % NEON_BORDER.length];
}

export function neonTextAt(index) {
  return NEON_TEXT[index % NEON_TEXT.length];
}

export function feedColor(key) {
  return BY_KEY[key] || BY_KEY.cyan;
}