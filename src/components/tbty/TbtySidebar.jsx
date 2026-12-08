import { Clock, Flame, House, RotateCw, Sparkles, ThumbsUp } from "lucide-react";
import { instanceLabel } from "@/lib/tbty/instances";

const ITEMS = [
  { id: "home", label: "Home", icon: House },
  { id: "trending", label: "Trending", icon: Flame },
  { id: "popular", label: "Popular", icon: Sparkles },
  { id: "history", label: "History", icon: Clock },
  { id: "liked", label: "Liked", icon: ThumbsUp },
];

export default function TbtySidebar({ view, onNavigate, instance, onRotate }) {
  return (
    <nav className="tb-scroll flex shrink-0 gap-1 overflow-x-auto border-b border-[var(--tb-line)] px-2 py-2 lg:h-[calc(100vh-57px)] lg:w-56 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-2 lg:py-4">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = view === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
              active
                ? "bg-[var(--tb-surface-2)] text-[var(--tb-text)]"
                : "text-[var(--tb-muted)] hover:bg-[var(--tb-surface)] hover:text-[var(--tb-text)]"
            }`}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </button>
        );
      })}

      <div className="mt-auto hidden border-t border-[var(--tb-line)] pt-3 lg:block">
        <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--tb-dim)]">Instance</p>
        <p className="mt-1 break-all px-3 text-[11.5px] leading-relaxed text-[var(--tb-muted)]">
          {instance ? instanceLabel(instance) : "picking one…"}
        </p>
        <button type="button" onClick={onRotate} className="tb-btn tb-btn-ghost mt-1 !h-7 !px-3 !text-[11px]">
          <RotateCw className="h-3 w-3" />
          Switch instance
        </button>
        <p className="mt-3 px-3 text-[10px] leading-relaxed text-[var(--tb-dim)]">
          Public Invidious instances, no account and no tracking.
        </p>
      </div>
    </nav>
  );
}