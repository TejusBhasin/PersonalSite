import { useMemo, useState } from "react";
import { GAMES } from "@/lib/games";
import GameCard from "@/components/games/GameCard";
import PageShell from "@/components/site/PageShell";
import SearchField from "@/components/site/SearchField";

const PAGE_SIZE = 48;

export default function Games() {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);

  const needle = query.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      needle
        ? GAMES.filter((g) => g.name.toLowerCase().includes(needle) || g.slug.includes(needle))
        : GAMES,
    [needle]
  );

  const playableCount = GAMES.filter((g) => !g.external).length;
  const catalogueCount = GAMES.length - playableCount;
  const shown = filtered.slice(0, limit);

  return (
    <PageShell
      eyebrow={`${playableCount} playable · ${catalogueCount} catalogue`}
      title="Games"
      lede="Playable here in the browser. Catalogue entries open on Classroom 6x in a new tab, since that site does not allow embedding."
      wide
    >
      <div className="border-b border-border pb-4">
        <SearchField
          value={query}
          onChange={(value) => {
            setQuery(value);
            setLimit(PAGE_SIZE);
          }}
          placeholder="Search games"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-[13px] text-muted-foreground">No games match “{query}”.</p>
      ) : (
        <>
          <ul className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {shown.map((game) => (
              <GameCard key={game.slug} game={game} />
            ))}
          </ul>

          {filtered.length > shown.length && (
            <button
              type="button"
              onClick={() => setLimit((n) => n + PAGE_SIZE)}
              className="btn-outline mt-8"
            >
              Show more ({filtered.length - shown.length} left)
            </button>
          )}
        </>
      )}
    </PageShell>
  );
}