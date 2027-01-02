import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { GAMES, gameEmbedUrl, isBuiltinGame } from "@/lib/games";
import Skipro360 from "@/components/games/Skipro360";
import OrbitDash from "@/components/games/OrbitDash";
import DinoGame from "@/components/games/DinoGame";

const BUILTIN_GAMES = {
  skipro360: Skipro360,
  orbitdash: OrbitDash,
  chromedino: DinoGame,
};

export default function PlayGame() {
  const { slug } = useParams();
  const game = GAMES.find((g) => g.slug === slug);
  const Builtin = isBuiltinGame(slug) ? BUILTIN_GAMES[slug] : null;

  if (!game) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-foreground">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">404</p>
        <h1 className="font-display text-2xl">Game not found</h1>
        <Link to="/games" className="btn-outline">
          <ArrowLeft className="h-3.5 w-3.5" />
          All games
        </Link>
      </div>
    );
  }

  // Catalogue games can't be embedded: they play on classroom6x's own site.
  if (game.external) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Classroom 6x catalogue
        </p>
        <h1 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] leading-tight">{game.name}</h1>
        <p className="max-w-sm text-[13.5px] leading-relaxed text-muted-foreground">
          This one plays on Classroom 6x's own site, which doesn't allow it to be embedded here.
        </p>
        <a href={game.url} target="_blank" rel="noopener noreferrer" className="btn-solid mt-2">
          Open game
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <Link
          to="/games"
          className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          Back to games
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-background text-foreground">
      <div className="flex h-14 shrink-0 items-center gap-4 border-b border-border px-4 sm:px-6">
        <Link
          to="/games"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">All games</span>
          <span className="sm:hidden">Back</span>
        </Link>
        <h1 className="mx-auto truncate font-display text-[15px] tracking-[-0.01em]">{game.name}</h1>
        {!Builtin ? (
          <a
            href={gameEmbedUrl(game.slug)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open game in a new tab"
            className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        ) : (
          <span className="w-4 shrink-0" />
        )}
      </div>

      {Builtin ? (
        <div className="w-full flex-1 overflow-hidden">
          <Builtin />
        </div>
      ) : (
        <iframe src={gameEmbedUrl(game.slug)} title={game.name} className="w-full flex-1" />
      )}
    </div>
  );
}