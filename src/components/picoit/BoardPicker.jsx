import { Radio } from "lucide-react";
import { BOARDS } from "@/lib/picoit/boards";

export default function BoardPicker({ value, onChange }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow">Your board</p>
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          {BOARDS.length} supported
        </span>
      </div>

      <div className="mt-3 space-y-2">
        {BOARDS.map((board) => {
          const active = board.id === value;
          return (
            <button
              key={board.id}
              type="button"
              onClick={() => onChange(board.id)}
              aria-pressed={active}
              className={`w-full rounded-md border px-3 py-2.5 text-left transition-colors ${
                active
                  ? "border-foreground bg-secondary"
                  : "border-border bg-transparent hover:border-foreground/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-foreground">{board.name}</span>
                {board.wifi && (
                  <span className="tneon-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.14em]">
                    <Radio className="h-3 w-3" />
                    WiFi
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                {board.chip} · {board.ram} SRAM · {board.flash}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}