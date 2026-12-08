import { fetchInvidious } from "../../shared/tbtyInstances.ts";
import { searchYouTube } from "../../shared/youtubeSearch.ts";

// Server-side fallback proxy for the /tbty page. The page talks to public Invidious
// instances directly first (no API key is involved anywhere); this endpoint exists for
// networks where the browser cannot reach them, and for search, which instances often
// refuse to datacenter IPs — there it falls back to YouTube's own search pages.
//
// Only the paths below are reachable, so this cannot be used as an open proxy.

const PATH_RULES = [
  /^\/api\/v1\/videos\/[A-Za-z0-9_-]{5,20}$/,
  /^\/api\/v1\/comments\/[A-Za-z0-9_-]{5,20}$/,
  /^\/api\/v1\/captions\/[A-Za-z0-9_-]{5,20}$/,
  /^\/api\/v1\/annotations\/[A-Za-z0-9_-]{5,20}$/,
  /^\/api\/v1\/channels\/[A-Za-z0-9_-]{5,40}$/,
  /^\/api\/v1\/channels\/[A-Za-z0-9_-]{5,40}\/(videos|shorts|streams|playlists|community|channels|latest|podcasts|releases|search)$/,
  /^\/api\/v1\/(trending|popular|stats)$/,
  /^\/api\/v1\/search$/,
  /^\/api\/v1\/search\/suggestions$/,
  /^\/api\/v1\/playlists\/[A-Za-z0-9_-]{5,60}$/,
  /^\/api\/v1\/mixes\/[A-Za-z0-9_-]{5,60}$/,
  /^\/api\/v1\/hashtag\/[A-Za-z0-9_-]{1,40}$/,
];

const PARAM_KEYS = [
  "q", "page", "sort_by", "sort", "date", "duration", "type", "features",
  "region", "hl", "continuation", "label", "lang", "tlang", "source", "pretty",
];

const allowedParams = (input) => {
  const out = {};
  if (!input || typeof input !== "object") return out;
  for (const key of PARAM_KEYS) {
    const value = input[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string" && typeof value !== "number") continue;
    const text = String(value);
    if (text.length > 800) continue;
    out[key] = text;
  }
  return out;
};

// Search is the one endpoint instances reliably block from servers: reuse the app's
// YouTube search and shape the results like an Invidious response.
async function searchFallback(params) {
  const out = await searchYouTube(String(params.q || ""), "videos", null);
  const results = out.results.map((v) => ({
    type: "video",
    videoId: v.videoId,
    title: v.title,
    author: v.author,
    authorId: v.authorId || "",
    lengthSeconds: v.lengthSeconds || 0,
    viewCount: v.viewCount || 0,
    publishedText: v.publishedText || "",
    videoThumbnails: [
      { url: `https://i.ytimg.com/vi/${v.videoId}/mqdefault.jpg`, quality: "medium" },
      { url: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`, quality: "high" },
    ],
  }));
  return { data: results, instance: "youtube" };
}

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const path = typeof body?.path === "string" ? body.path : "";
    if (!PATH_RULES.some((rule) => rule.test(path))) {
      return Response.json({ error: "Unsupported path" }, { status: 400 });
    }
    const params = allowedParams(body?.params);
    const text = body?.text === true;

    const found = await fetchInvidious(path, params, { text });
    if (found) {
      return text ? new Response(found.text, { headers: { "Content-Type": "text/vtt; charset=utf-8" } }) : Response.json(found);
    }

    if (path === "/api/v1/search" && params.q) {
      return Response.json(await searchFallback(params));
    }
    if (path === "/api/v1/search/suggestions") {
      return Response.json({ query: params.q || "", suggestions: [] });
    }
    return Response.json({ error: "No instance answered" }, { status: 502 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}