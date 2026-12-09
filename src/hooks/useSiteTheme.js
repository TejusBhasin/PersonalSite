import { useEffect, useState } from "react";

// Site-wide light/dark. The dark palette is the default in :root; light mode is the `.light`
// class on <html>, which index.css uses to swap every token. The choice is stored per device and
// mirrored into <meta name="theme-color"> so the phone browser chrome follows.

const KEY = "tb_theme";
const listeners = new Set();

function readStored() {
  try {
    return localStorage.getItem(KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

let current = typeof document === "undefined" ? "dark" : readStored();

export function applySiteTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#ffffff" : "#000000");
}

export function setSiteTheme(theme) {
  current = theme === "light" ? "light" : "dark";
  try {
    localStorage.setItem(KEY, current);
  } catch {
    // Private mode: the choice simply does not persist.
  }
  applySiteTheme(current);
  listeners.forEach((fn) => fn(current));
}

export default function useSiteTheme() {
  const [theme, setTheme] = useState(current);

  useEffect(() => {
    const listener = (next) => setTheme(next);
    listeners.add(listener);
    applySiteTheme(current);
    return () => listeners.delete(listener);
  }, []);

  return { theme, toggle: () => setSiteTheme(current === "light" ? "dark" : "light") };
}