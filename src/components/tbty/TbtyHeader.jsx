import { useEffect, useState } from "react";
import { Menu, RotateCw, Search, X } from "lucide-react";
import { instanceLabel, tbtyFetch } from "@/lib/tbty/instances";

export default function TbtyHeader({ query, onQuery, onSearch, instance, onRotate, onHome, onMenu }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await tbtyFetch("/api/v1/search/suggestions", { q });
        if (!cancelled) setSuggestions((res.data?.suggestions || []).slice(0, 8));
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const submit = (value) => {
    const text = String(value ?? query).trim();
    if (!text) return;
    setOpen(false);
    setSuggestions([]);
    onQuery(text);
    onSearch(text);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--tb-line)] bg-[#0a0a0b]/95 backdrop-blur">
      <div className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
        {onMenu && (
          <button type="button" onClick={onMenu} className="tb-btn tb-btn-ghost !px-2 lg:hidden" aria-label="Browse">
            <Menu className="h-4 w-4" />
          </button>
        )}
        <button type="button" onClick={onHome} className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-[19px] font-black tracking-tight text-[var(--tb-accent)]">tbty</span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--tb-dim)] sm:block">
            video
          </span>
        </button>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="relative mx-auto w-full max-w-xl"
        >
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--tb-line)] bg-[var(--tb-surface)] pl-3 pr-1 focus-within:border-[#4a4f59]">
            <Search className="h-4 w-4 shrink-0 text-[var(--tb-dim)]" />
            <input
              value={query}
              onChange={(event) => {
                onQuery(event.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onBlur={() => window.setTimeout(() => setOpen(false), 120)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
                if (event.key === "Escape") setOpen(false);
              }}
              placeholder="Search"
              className="h-9 w-full bg-transparent text-[13.5px] text-[var(--tb-text)] outline-none placeholder:text-[var(--tb-dim)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  onQuery("");
                  setSuggestions([]);
                }}
                className="rounded-full p-1 text-[var(--tb-dim)] hover:text-[var(--tb-text)]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button type="submit" className="tb-btn tb-btn-primary !h-8 !rounded-full !px-3" aria-label="Search">
              <Search className="h-3.5 w-3.5" />
            </button>
          </div>

          {open && suggestions.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-[var(--tb-line)] bg-[var(--tb-surface)] py-1 shadow-2xl">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => submit(suggestion)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-[var(--tb-text)] hover:bg-[var(--tb-surface-2)]"
                  >
                    <Search className="h-3.5 w-3.5 shrink-0 text-[var(--tb-dim)]" />
                    <span className="truncate">{suggestion}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </form>

        <button
          type="button"
          onClick={onRotate}
          title="Switch to another instance"
          className="tb-btn !hidden !h-8 !gap-1.5 !px-2.5 sm:!inline-flex"
        >
          <RotateCw className="h-3.5 w-3.5 text-[var(--tb-dim)]" />
          <span className="max-w-[140px] truncate text-[11px] font-semibold text-[var(--tb-muted)]">
            {instance ? instanceLabel(instance) : "auto instance"}
          </span>
        </button>
      </div>
    </header>
  );
}