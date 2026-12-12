import { FileCode2, Wifi } from "lucide-react";

const MODES = [
  {
    id: "offline",
    label: "Offline payload",
    icon: FileCode2,
    hint: "The text sits in code.py with every timing field. No network.",
  },
  {
    id: "online",
    label: "WiFi remote",
    icon: Wifi,
    hint: "The board asks a payload URL for JSON commands.",
  },
];

export default function BuildMode({ value, onChange, board }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <p className="eyebrow">Build type</p>
      <div className="mt-3 space-y-2">
        {MODES.map((mode) => {
          const disabled = mode.id === "online" && !board.wifi;
          const active = value === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(mode.id)}
              className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2.5 text-left transition-colors ${
                active ? "border-foreground bg-secondary" : "border-border hover:border-foreground/60"
              } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
            >
              <mode.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
              <span className="min-w-0">
                <span className="block text-[11.5px] font-semibold text-foreground">{mode.label}</span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-muted-foreground">
                  {disabled ? `${board.name} has no radio: pick a W board for this one.` : mode.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}