// Formatting helpers shared by every /tbty view.

export const fmtDuration = (seconds) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
};

export const fmtCount = (value) => {
  const n = Number(value) || 0;
  if (n >= 1e9) return `${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K`;
  return String(n);
};

export const fmtViews = (value) => {
  const n = Number(value) || 0;
  return n ? `${fmtCount(n)} views` : "No views";
};

export const fmtPublished = (video) => {
  if (!video) return "";
  if (video.publishedText) return video.publishedText;
  const stamp = Number(video.published);
  if (!stamp) return "";
  const diff = Math.max(0, Date.now() / 1000 - stamp);
  if (diff < 3600) return `${Math.max(1, Math.round(diff / 60))} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  if (diff < 2592000) return `${Math.round(diff / 86400)} d ago`;
  if (diff < 31536000) return `${Math.round(diff / 2592000)} mo ago`;
  return `${Math.round(diff / 31536000)} y ago`;
};

export const thumbUrl = (videoId, instance, size = "mqdefault") =>
  instance
    ? `${instance}/vi/${videoId}/${size}.jpg`
    : `https://i.ytimg.com/vi/${videoId}/${size}.jpg`;

// Search, trending, playlists and channel listings all carry a slightly different
// video shape; the UI only ever needs these fields.
export const normalizeVideo = (item) => {
  if (!item || !item.videoId) return null;
  const thumb = Array.isArray(item.videoThumbnails) && item.videoThumbnails.length
    ? item.videoThumbnails[item.videoThumbnails.length - 1].url
    : "";
  return {
    videoId: item.videoId,
    title: item.title || "",
    author: item.author || "",
    authorId: item.authorId || "",
    lengthSeconds: Number(item.lengthSeconds) || 0,
    viewCount: Number(item.viewCount) || 0,
    publishedText: fmtPublished(item),
    thumbnail: thumb,
    live: Boolean(item.liveNow),
    description: item.description || "",
  };
};

export const listFrom = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of ["videos", "results", "items", "comments"]) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
};

const toSeconds = (stamp) => {
  const parts = String(stamp).replace(",", ".").split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n))) return 0;
  return parts.reduce((acc, part) => acc * 60 + part, 0);
};

// WebVTT from /api/v1/captions/:id. Cue markup (<v Speaker>, <c.colorname>) is stripped:
// the player draws plain text so a caption can never inject anything into the page.
export const parseVtt = (text) => {
  if (!text) return [];
  const cues = [];
  for (const block of String(text).replace(/\r/g, "").split(/\n{2,}/)) {
    const lines = block.split("\n").filter((line) => line.trim());
    if (!lines.length) continue;
    const index = lines.findIndex((line) => line.includes("-->"));
    if (index === -1) continue;
    const [startRaw, endRaw] = lines[index].split("-->");
    const body = lines
      .slice(index + 1)
      .join("\n")
      .replace(/<[^>]*>/g, "")
      .trim();
    if (!body) continue;
    cues.push({
      start: toSeconds((startRaw || "").trim().split(/\s+/)[0]),
      end: toSeconds((endRaw || "").trim().split(/\s+/)[0]),
      text: body,
    });
  }
  return cues.sort((a, b) => a.start - b.start);
};

export const activeCue = (cues, time) => {
  if (!cues.length) return "";
  for (const cue of cues) {
    if (time >= cue.start && time < cue.end) return cue.text;
    if (cue.start > time) break;
  }
  return "";
};