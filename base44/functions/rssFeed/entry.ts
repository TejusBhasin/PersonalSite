import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Merges every enabled feed in the RssFeed dataset into one list. It runs on the server because
// most publishers send no CORS headers, so the browser cannot read their XML directly.
//
// One shared cache per warm instance keeps the page fast and keeps us from hammering the sources.

const CACHE_MS = 4 * 60 * 1000;
const FEED_TIMEOUT_MS = 9000;
const MAX_CHARS = 500000;
const PER_FEED_ITEMS = 12;
const MAX_ITEMS = 80;

let cache = { at: 0, payload: null };

function decodeEntities(text) {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

function cleanText(raw) {
  if (!raw) return '';
  const text = String(raw)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(text).replace(/\s+/g, ' ').trim();
}

function pick(block, tags) {
  for (const tag of tags) {
    const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
    if (match && match[1] && match[1].trim()) return match[1];
  }
  return '';
}

function pickAttr(block, tag, attr) {
  const match = block.match(new RegExp(`<${tag}\\b[^>]*\\b${attr}=["']([^"']+)["']`, 'i'));
  return match ? match[1] : '';
}

function parseDate(raw) {
  if (!raw) return null;
  const text = cleanText(raw);
  const time = new Date(text).getTime();
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

function parseFeed(xml, feed) {
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  const items = [];
  const seen = new Set();

  for (const block of blocks.slice(0, PER_FEED_ITEMS * 2)) {
    const title = cleanText(pick(block, ['title']));
    const link =
      cleanText(pick(block, ['link'])) || pickAttr(block, 'link', 'href') || cleanText(pick(block, ['guid', 'id']));
    if (!title || !link || seen.has(link)) continue;
    seen.add(link);

    const summary = cleanText(pick(block, ['description', 'summary', 'content:encoded', 'content'])).slice(0, 240);

    items.push({
      id: `${feed.id}-${link}`,
      title: title.slice(0, 220),
      link,
      summary,
      date: parseDate(pick(block, ['pubDate', 'published', 'updated', 'dc:date', 'date'])),
      source: feed.label,
      color: feed.color || 'cyan',
      category: feed.category || '',
    });

    if (items.length >= PER_FEED_ITEMS) break;
  }

  return items;
}

async function loadFeed(feed) {
  if (!/^https?:\/\//i.test(feed.url || '')) throw new Error('Invalid feed URL');
  const response = await fetch(feed.url, {
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; TejusFeed/1.0)',
      accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const xml = (await response.text()).slice(0, MAX_CHARS);
  return parseFeed(xml, feed);
}

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Math.max(Number(body?.limit) || 40, 1), MAX_ITEMS);
    const fresh = body?.fresh === true;

    const base44 = createClientFromRequest(req);
    const page = await base44.asServiceRole.entities.RssFeed.filter(
      { enabled: true },
      { sort: 'sort_order', limit: 50 }
    );
    const feeds = Array.isArray(page) ? page : page?.items || [];

    // The cache is keyed to the exact set of sources, so adding, editing or removing a feed shows
    // up on the very next load instead of hiding behind a cached copy for the rest of the window.
    const signature = feeds.map((feed) => `${feed.id}:${feed.url}:${feed.enabled}`).join('|');

    if (!fresh && cache.payload && cache.signature === signature && Date.now() - cache.at < CACHE_MS) {
      return Response.json({ ...cache.payload, items: cache.payload.items.slice(0, limit), cached: true });
    }

    const results = await Promise.allSettled(feeds.map((feed) => loadFeed(feed)));
    const errors = [];
    const lists = [];

    results.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        lists.push(
          result.value
            .slice()
            .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
        );
      } else {
        errors.push({ label: feeds[index]?.label || 'Feed', error: String(result.reason?.message || result.reason) });
      }
    });

    // One story from every source, then the next story from every source, and so on, so the cards
    // show the breadth of the feeds rather than whichever one publishes most often.
    const items = [];
    for (let depth = 0; items.length < MAX_ITEMS; depth += 1) {
      const round = lists.filter((list) => depth < list.length);
      if (round.length === 0) break;
      round.forEach((list) => {
        if (items.length < MAX_ITEMS) items.push(list[depth]);
      });
    }

    const payload = {
      items: items.slice(0, MAX_ITEMS),
      feeds: feeds.map((feed) => ({
        id: feed.id,
        label: feed.label,
        color: feed.color || 'cyan',
        category: feed.category || '',
        site_url: feed.site_url || '',
      })),
      errors,
      fetched_at: new Date().toISOString(),
    };

    cache = { at: Date.now(), payload, signature };
    return Response.json({ ...payload, items: payload.items.slice(0, limit), cached: false });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}