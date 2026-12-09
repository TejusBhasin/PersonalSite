import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { callAdmin } from "@/lib/adminApi";
import { FEED_COLORS } from "@/lib/neon";

const EMPTY = { id: "", label: "", url: "", category: "", color: "cyan", enabled: true };

const FIELD =
  "w-full border border-border rounded-md bg-background px-3 py-2 text-sm outline-none focus:border-foreground";

export default function FeedAdmin({ code }) {
  const [feeds, setFeeds] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    try {
      const data = await callAdmin(code, { action: "rssList" });
      setFeeds(data.feeds || []);
    } catch (error) {
      setFeeds([]);
      setNotice(error.message);
    }
  }, [code]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      await callAdmin(code, { action: "rssSave", ...form });
      setForm(EMPTY);
      setNotice("Feed saved.");
      await load();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (feed) => {
    setNotice("");
    try {
      await callAdmin(code, { action: "rssToggle", id: feed.id, enabled: !feed.enabled });
      await load();
    } catch (error) {
      setNotice(error.message);
    }
  };

  const remove = async (feed) => {
    if (!window.confirm(`Remove ${feed.label} from the feed?`)) return;
    setNotice("");
    try {
      await callAdmin(code, { action: "rssDelete", id: feed.id });
      setNotice(`${feed.label} removed.`);
      await load();
    } catch (error) {
      setNotice(error.message);
    }
  };

  return (
    <section className="mt-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-black tracking-tight">Feed sources</h2>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
            RSS and Atom URLs behind /rss and the block at the bottom of the home page
          </p>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
          {feeds ? `${feeds.length} sources` : "loading"}
        </span>
      </div>

      <form onSubmit={save} className="neon neon-2 rounded-xl p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Name</span>
            <input
              value={form.label}
              onChange={(event) => setForm({ ...form, label: event.target.value })}
              placeholder="The Verge"
              className={FIELD}
              required
            />
          </label>
          <label className="block lg:col-span-2">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Feed URL</span>
            <input
              value={form.url}
              onChange={(event) => setForm({ ...form, url: event.target.value })}
              placeholder="https://example.com/rss.xml"
              className={FIELD}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Tag</span>
            <input
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
              placeholder="Aviation"
              className={FIELD}
            />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {FEED_COLORS.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => setForm({ ...form, color: color.value })}
              className={`inline-flex h-8 items-center gap-2 rounded-full border px-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                form.color === color.value ? "border-foreground text-foreground" : "border-border text-muted-foreground"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${color.dot}`} />
              {color.label}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2">
            {form.id && (
              <button
                type="button"
                onClick={() => setForm(EMPTY)}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-[10px] font-bold uppercase tracking-widest hover:border-foreground"
              >
                <X className="h-3.5 w-3.5" />
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-background hover:bg-foreground/80 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {form.id ? "Update feed" : "Add feed"}
            </button>
          </div>
        </div>

        {notice && (
          <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-foreground/70">{notice}</p>
        )}
      </form>

      <div className="mt-4 overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-foreground text-background text-left">
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">Source</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">URL</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">Tag</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide">Live</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-right">Edit</th>
            </tr>
          </thead>
          <tbody>
            {feeds === null && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  Loading…
                </td>
              </tr>
            )}
            {feeds !== null && feeds.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  No feeds yet. Add one above.
                </td>
              </tr>
            )}
            {(feeds || []).map((feed) => (
              <tr key={feed.id} className="border-t border-border/60 odd:bg-card/50">
                <td className="px-4 py-3 whitespace-nowrap font-semibold text-foreground">{feed.label}</td>
                <td className="px-4 py-3 max-w-[280px] truncate text-muted-foreground">{feed.url}</td>
                <td className="px-4 py-3 text-muted-foreground">{feed.category || "—"}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggle(feed)}
                    className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${
                      feed.enabled ? "border-foreground text-foreground" : "border-border text-muted-foreground"
                    }`}
                  >
                    {feed.enabled ? "On" : "Off"}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          id: feed.id,
                          label: feed.label || "",
                          url: feed.url || "",
                          category: feed.category || "",
                          color: feed.color || "cyan",
                          enabled: feed.enabled !== false,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:border-foreground"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(feed)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest hover:border-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}