// Instance pool for the /tbty page. Public Invidious instances need no API key, but they go
// down, rate-limit and block datacenter IPs, so every call is retried against a different
// instance until one answers. Reputable instances come first, in random order; the live
// directory (api.invidious.io) adds any newer clearnet node after them.
//
// The browser keeps its own copy of this list in src/lib/tbty/instances.js, because it tries
// instances directly first and only falls back to this server proxy.

const REPUTABLE = [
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

const DIRECTORY_URL = "https://api.invidious.io/instances.json?sort_by=type,health";
const DIRECTORY_TTL_MS = 10 * 60 * 1000;
const MAX_TRIES = 6;
const ATTEMPT_TIMEOUT_MS = 9000;

let directoryCache = { at: 0, list: [] };

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

async function directoryInstances() {
  if (Date.now() - directoryCache.at < DIRECTORY_TTL_MS) return directoryCache.list;
  try {
    const res = await fetch(DIRECTORY_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return directoryCache.list;
    const raw = await res.json();
    const list = [];
    for (const entry of Array.isArray(raw) ? raw : []) {
      const info = Array.isArray(entry) ? entry[1] : entry;
      if (!info || typeof info.uri !== "string" || info.type !== "https") continue;
      if (!info.monitor || typeof info.monitor.uptime !== "number") continue;
      const url = info.uri.replace(/\/+$/, "");
      if (!url.startsWith("https://")) continue;
      list.push(url);
      if (list.length >= 20) break;
    }
    directoryCache = { at: Date.now(), list };
    return list;
  } catch {
    return directoryCache.list;
  }
}

export async function candidateInstances() {
  const extra = (await directoryInstances()).filter((url) => !REPUTABLE.includes(url));
  return [...shuffle(REPUTABLE), ...shuffle(extra)];
}

function buildQuery(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

/**
 * Fetch an Invidious API path, rotating instances until one answers.
 * Returns { data | text, instance } or null when every candidate failed.
 */
export async function fetchInvidious(path, params = {}, opts = {}) {
  const candidates = await candidateInstances();
  const query = buildQuery(params);
  const failed = [];

  for (const base of candidates.slice(0, MAX_TRIES)) {
    try {
      const res = await fetch(`${base}${path}${query}`, {
        headers: {
          "Accept": opts.text ? "text/vtt, text/plain, */*" : "application/json",
          "User-Agent": "Mozilla/5.0 (compatible; tbty/1.0)",
        },
        signal: AbortSignal.timeout(ATTEMPT_TIMEOUT_MS),
      });
      if (!res.ok) {
        failed.push(`${base} ${res.status}`);
        continue;
      }
      if (opts.text) {
        const text = await res.text();
        if (!text.trim()) {
          failed.push(`${base} empty`);
          continue;
        }
        return { text, instance: base };
      }
      const data = await res.json();
      // Instances answer 200 with an error payload when their own upstream fails.
      if (data && !Array.isArray(data) && typeof data === "object" && data.error) {
        failed.push(`${base} error`);
        continue;
      }
      return { data, instance: base };
    } catch {
      failed.push(`${base} unreachable`);
    }
  }
  return null;
}

export { shuffle };