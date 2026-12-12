import { OS_TARGETS } from "@/lib/picoit/boards";

export default function OsTargets({ value, onChange }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <p className="eyebrow">Target machine</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {OS_TARGETS.map((target) => {
          const active = target.id === value;
          return (
            <button
              key={target.id}
              type="button"
              onClick={() => onChange(target.id)}
              aria-pressed={active}
              className={`rounded-md border px-3 py-2 text-left transition-colors ${
                active
                  ? "border-foreground bg-secondary"
                  : "border-border hover:border-foreground/40"
              }`}
            >
              <span className="block text-[12.5px] font-semibold text-foreground">{target.label}</span>
              <span className="mt-0.5 block text-[10px] leading-snug text-muted-foreground">{target.hint}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}