import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import { GAMES } from "@/lib/games";
import GameCard from "@/components/games/GameCard";

const MONT = { fontFamily: "'Montserrat', system-ui, sans-serif" };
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
    <main className="min-h-screen bg-background text-foreground px-6 py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase text-foreground/60 hover:text-foreground transition-colors duration-300 mb-10"
        style={MONT}
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-5xl font-black tracking-tight text-foreground" style={MONT}>
            Games
          </h1>
          <p className="text-sm md:text-base text-muted-foreground font-medium tracking-wide uppercase mt-2" style={MONT}>
            {playableCount} playable here · {catalogueCount} more from the Classroom 6x catalogue
          </p>
          <p className="text-xs text-muted-foreground/70 mt-2 max-w-2xl leading-relaxed" style={MONT}>
            The dashed cards open on Classroom 6x's own site in a new tab, since that site doesn't
            allow its games to be embedded here.
          </p>
        </div>

        <div className="relative mb-8 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            placeholder="Search games..."
            className="w-full bg-card/80 backdrop-blur-sm border border-border/60 rounded-full pl-11 pr-5 py-3 text-sm font-semibold tracking-wide text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-foreground/40 transition-colors"
            style={MONT}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-muted-foreground font-medium" style={MONT}>
            No games match "{query}".
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {shown.map((game) => (
                <GameCard key={game.slug} game={game} />
              ))}
            </div>

            {filtered.length > shown.length && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setLimit((n) => n + PAGE_SIZE)}
                  className="px-6 py-3 rounded-full border border-border/60 bg-card/80 text-xs font-bold tracking-[0.2em] uppercase text-foreground/70 hover:text-foreground hover:border-foreground/40 transition-colors"
                  style={MONT}
                >
                  Show more ({filtered.length - shown.length} left)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}