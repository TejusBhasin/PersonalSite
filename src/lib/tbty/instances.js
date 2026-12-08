import { base44 } from "@/api/base44Client";

// Public Invidious instances need no API key at all. Every request picks a random instance
// from this reputable pool, keeps whichever one answered, and moves to the next when an
// instance is down, rate-limited or returns an error. The server proxy (function "tbty") is
// the last resort, for networks where the browser cannot reach any instance.
export const REPUTABLE = [
  "https://yewtu.be",
  "https://inv.nadeko.net",
  "https://invidious.tiekoetter.com",
  "https://invidious.nerdvpn.de",
  "https://yt.artemislena.eu",
  "https://invidious.privacydev.net",
  "https://inv.tux.pizza",
  "https://iv.melmac.space",
  "https://invidious.flokinet.to",
  "https://invidious.private.coffee",
  "https://iv.datura.network",
  "https://invidious.fdn.fr",
  "https://yt.chocolatemoo53.com",
  "https://invidious.jing.rocks",
  "https://yt.drgnz.club",
  "https://invidious.reallyaweso.me",
  "https://invidious.einfachzocken.eu",
  "https://invidious.materialio.us",
  "https://iv.duti.dev",
  "https://vid.puffyan.us",
];

const CACHE_KEY = "tbty_instance";
const TIMEOUT_MS = 8000;
const BATCH = 3;
const MAX_CANDIDATES = 6;

let active = "";
const listeners = new Set();

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const instanceLabel = (url) => String(url || "").replace(/^https?:\/\//, "");

export function getActiveInstance() {
  if (active) return active;
  try {
    return localStorage.getItem(CACHE_KEY) || "";
  } catch {
    return "";
  }
}

export function subscribeInstance(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function remember(url) {
  if (!url || url === "youtube") return;
  active = url;
  try {
    localStorage.setItem(CACHE_KEY, url);
  } catch {
    // private mode: the in-memory value still works for this visit
  }
  listeners.forEach((fn) => fn(url));
}

// Manual switch from the UI: forget the current instance and shuffle again.
export function rotateInstance() {
  active = "";
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(""));
}

const buildQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
};

async function attempt(base, path, params, opts) {
  const res = await fetch(`${base}${path}${buildQuery(params)}`, {
    headers: { Accept: opts.text ? "text/vtt, text/plain, */*" : "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${base} ${res.status}`);
  if (opts.text) {
    const text = await res.text();
    if (!text.trim()) throw new Error(`${base} empty`);
    return { text, instance: base };
  }
  const data = await res.json();
  // Instances answer 200 with an error payload when their own upstream is failing.
  if (data && !Array.isArray(data) && typeof data === "object" && data.error) {
    throw new Error(`${base} error`);
  }
  return { data, instance: base };
}

// Three instances are asked at once: whichever answers first wins, the rest are ignored.
async function raceBatch(bases, path, params, opts) {
  const settled = await Promise.allSettled(bases.map((base) => attempt(base, path, params, opts)));
  const hit = settled.find((entry) => entry.status === "fulfilled");
  return hit ? hit.value : null;
}

/**
 * Call an Invidious API path with instance rotation.
 * Resolves { data | text, instance }. Throws when nothing answered.
 */
export async function tbtyFetch(path, params = {}, opts = {}) {
  const cached = getActiveInstance();
  const pool = shuffle(REPUTABLE.filter((url) => url !== cached));
  const ordered = [cached, ...pool].filter(Boolean).slice(0, MAX_CANDIDATES);

  if (cached) {
    try {
      const hit = await attempt(cached, path, params, opts);
      remember(hit.instance);
      return hit;
    } catch {
      // The remembered instance stopped answering; fall through to the pool.
    }
  }

  for (let i = 0; i < ordered.length; i += BATCH) {
    const hit = await raceBatch(ordered.slice(i, i + BATCH), path, params, opts);
    if (hit) {
      remember(hit.instance);
      return hit;
    }
  }

  // Last resort: our own server proxy (it also covers search, which instances block for servers).
  const res = await base44.functions.invoke("tbty", { path, params, text: opts.text === true });
  const data = res?.data;
  if (opts.text) {
    if (typeof data === "string" && data.trim()) return { text: data, instance: "proxy" };
    throw new Error("No instance could be reached.");
  }
  if (data && typeof data === "object" && !data.error) return { data, instance: "proxy" };
  throw new Error(data?.error || "No instance could be reached.");
}

// Probes a DASH manifest on one instance, for the player.
export async function probeDash(instance, videoId) {
  if (!instance || !videoId || !/^https?:\/\//.test(instance)) return "";
  const manifest = `${instance}/api/manifest/dash/id/${videoId}?local=true`;
  try {
    const res = await fetch(manifest, { signal: AbortSignal.timeout(9000) });
    if (!res.ok) return "";
    const xml = await res.text();
    return xml.includes("<BaseURL>") ? manifest : "";
  } catch {
    return "";
  }
}