import { useEffect, useState } from "react";

// Site-wide look. Two independent settings:
//   mode — "dark" (default) or "light", the plain black-and-white palettes in :root / .light
//   skin — "default", "boba" or "blueprint", whole palettes that replace the two above
// Picking a skin takes over the page, so the light/dark toggle goes back to the default look.
// Everything is a class on <html>; index.css does the swapping. Stored per device.

const MODE_KEY = "tb_theme";
const SKIN_KEY = "tb_skin";
export const SKINS = ["default", "boba", "blueprint"];

const listeners = new Set();

function readMode() {
  try {
    return localStorage.getItem(MODE_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function readSkin() {
  try {
    const value = localStorage.getItem(SKIN_KEY);
    return SKINS.includes(value) ? value : "default";
  } catch {
    return "default";
  }
}

const isBrowser = typeof document !== "undefined";

let mode = isBrowser ? readMode() : "dark";
let skin = isBrowser ? readSkin() : "default";

function chromeColor() {
  if (skin === "boba") return "#fbf6ef";
  if (skin === "blueprint") return "#0c2745";
  return mode === "light" ? "#ffffff" : "#000000";
}

export function applySiteTheme() {
  const root = document.documentElement;
  root.classList.toggle("light", skin === "default" && mode === "light");
  root.classList.toggle("boba", skin === "boba");
  root.classList.toggle("blueprint", skin === "blueprint");
  root.style.colorScheme = skin === "blueprint" ? "dark" : skin === "boba" ? "light" : mode;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", chromeColor());
}

function persist() {
  try {
    localStorage.setItem(MODE_KEY, mode);
    localStorage.setItem(SKIN_KEY, skin);
  } catch {
    // Private mode: the choice simply does not persist.
  }
  applySiteTheme();
  listeners.forEach((fn) => fn({ mode, skin }));
}

export function setSiteTheme(next) {
  mode = next === "light" ? "light" : "dark";
  skin = "default";
  persist();
}

export function setSiteSkin(next) {
  skin = SKINS.includes(next) ? next : "default";
  persist();
}

export default function useSiteTheme() {
  const [state, setState] = useState({ mode, skin });

  useEffect(() => {
    const listener = (next) => setState(next);
    listeners.add(listener);
    applySiteTheme();
    return () => listeners.delete(listener);
  }, []);

  return {
    theme: state.mode,
    skin: state.skin,
    toggle: () => setSiteTheme(state.mode === "light" ? "dark" : "light"),
    setSkin: setSiteSkin,
  };
}