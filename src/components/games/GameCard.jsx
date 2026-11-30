import { Link } from "react-router-dom";
import { Gamepad2, Play, ExternalLink } from "lucide-react";

const MONT = { fontFamily: "'Montserrat', system-ui, sans-serif" };

// The Chrome Dino card gets its own pastel green treatment.
const CARD_TINT = {
  chromedino: "bg-emerald-100/80 border-emerald-300 hover:bg-emerald-100 hover:border-emerald-500",
};

export default function GameCard({ game }) {
  const shell = `group border rounded-xl px-5 py-4 flex items-center justify-between gap-3 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 ${
    CARD_TINT[game.slug] ||
    "bg-card/80 backdrop-blur-sm border-border/60 hover:border-foreground/30 hover:bg-card"
  }`;

  const body = (
    <>
      <Gamepad2 className="w-5 h-5 shrink-0 text-foreground/50 group-hover:text-foreground transition-colors" />
      <span
        className="flex-1 truncate text-xs sm:text-sm font-bold text-foreground/80 group-hover:text-foreground tracking-wide"
        style={MONT}
      >
        {game.name}
      </span>
    </>
  );

  // Catalogue games play on their own site, so they open in a new tab instead of a route.
  if (game.external) {
    return (
      <a
        href={game.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${shell} border-dashed`}
        title={`${game.name} — opens on Classroom 6x`}
      >
        {body}
        <ExternalLink className="w-4 h-4 shrink-0 text-foreground/30 opacity-0 group-hover:opacity-100 group-hover:text-foreground transition-all duration-300" />
      </a>
    );
  }

  return (
    <Link to={`/games/${game.slug}`} className={shell}>
      {body}
      <Play className="w-4 h-4 shrink-0 text-foreground/30 opacity-0 group-hover:opacity-100 group-hover:text-foreground transition-all duration-300" />
    </Link>
  );
}