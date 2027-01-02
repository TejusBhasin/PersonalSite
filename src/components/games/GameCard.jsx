import { Link } from "react-router-dom";
import { ExternalLink, Play } from "lucide-react";

// One row per game. Playable titles are routes; catalogue titles open on Classroom 6x.
export default function GameCard({ game }) {
  const body = (
    <>
      <span className="min-w-0 flex-1 truncate text-[14px] text-foreground">{game.name}</span>
      {game.external ? (
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
      ) : (
        <Play className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
      )}
    </>
  );

  if (game.external) {
    return (
      <li className="border-b border-border">
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`${game.name} — opens on Classroom 6x`}
          className="group flex items-center gap-4 py-3 transition-colors hover:bg-secondary/40"
        >
          {body}
        </a>
      </li>
    );
  }

  return (
    <li className="border-b border-border">
      <Link
        to={`/games/${game.slug}`}
        className="group flex items-center gap-4 py-3 transition-colors hover:bg-secondary/40"
      >
        {body}
      </Link>
    </li>
  );
}