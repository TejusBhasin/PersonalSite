import { useState } from "react";
import { Wand2 } from "lucide-react";

const DEFAULTS = {
  message: "",
  pressEnter: true,
  startDelay: "1.5",
  typeDelay: "0.02",
  keyGap: "0.02",
  repeatDelay: "10",
  repeatCount: "0",
  hotkey: "",
};

const NUMBER_FIELDS = [
  {
    key: "startDelay",
    label: "Start delay",
    unit: "seconds",
    explain: "How long it waits after boot before typing. 0 means it starts instantly, so the window has to be focused already.",
    presets: [
      { label: "Instant", value: "0" },
      { label: "1.5s", value: "1.5" },
      { label: "5s", value: "5" },
    ],
  },
  {
    key: "typeDelay",
    label: "Key hold",
    unit: "seconds",
    explain: "How long each key stays pressed. 0.02 is the safe default; go lower and fast machines start dropping characters.",
    presets: [
      { label: "0.01", value: "0.01" },
      { label: "0.02", value: "0.02" },
      { label: "0.05", value: "0.05" },
    ],
  },
  {
    key: "keyGap",
    label: "Gap between keys",
    unit: "seconds",
    explain: "The pause between one character and the next. Raise it to 0.05 if an app misses letters.",
    presets: [
      { label: "0.02", value: "0.02" },
      { label: "0.05", value: "0.05" },
      { label: "0.1", value: "0.1" },
    ],
  },
  {
    key: "repeatDelay",
    label: "Wait before repeating",
    unit: "seconds",
    explain: "How long it idles between one full pass and the next.",
    presets: [
      { label: "5s", value: "5" },
      { label: "10s", value: "10" },
      { label: "60s", value: "60" },
    ],
  },
  {
    key: "repeatCount",
    label: "How many times",
    unit: "passes",
    explain: "How many passes to type before it stops. 0 repeats forever until the board is unplugged.",
    presets: [
      { label: "Forever", value: "0" },
      { label: "Once", value: "1" },
      { label: "10x", value: "10" },
    ],
  },
];

export default function PayloadFields({ onGenerate, busy }) {
  const [fields, setFields] = useState(DEFAULTS);
  const [error, setError] = useState("");

  const set = (key, value) => setFields((prev) => ({ ...prev, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (!fields.message.trim()) {
      setError("Type the message the board should write.");
      return;
    }
    setError("");
    onGenerate(fields);
  };

  return (
    <form onSubmit={submit} className="rounded-lg border border-border bg-card">
      <div className="border-b border-border p-4">
        <p className="eyebrow">Offline payload</p>
        <h2 className="mt-2 text-[15px] font-semibold text-foreground">Every field, before it builds</h2>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
          Fill these in and the generated code.py uses exactly these values. Each one is explained under
          its box, and every value stays editable at the top of the file afterwards.
        </p>
      </div>

      <div className="space-y-4 p-4">
        <label className="block">
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Message</span>
          <textarea
            rows={4}
            value={fields.message}
            onChange={(event) => set("message", event.target.value)}
            placeholder={"Never Gonna Give You Up\nLol get rickrolled\nVisit TejusBhasin.info"}
            className="tb-scroll mt-1 w-full resize-y rounded-md border border-border bg-background px-3 py-2 font-mono text-[12px] leading-relaxed text-foreground outline-none transition-colors focus:border-foreground"
          />
          <span className="mt-1 block text-[10.5px] leading-snug text-muted-foreground">
            Exactly what gets typed, character for character. Each line break is typed as Enter, so one
            line here is one line on the target machine.
          </span>
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border p-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Enter after the message</span>
            <div className="mt-1.5 flex gap-1.5">
              {[
                { label: "Press Enter", value: true },
                { label: "No Enter", value: false },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  onClick={() => set("pressEnter", option.value)}
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                    fields.pressEnter === option.value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <span className="mt-1.5 block text-[10.5px] leading-snug text-muted-foreground">
              Sends a Return keypress after the last character, so a chat box or terminal actually submits
              the text. Turn it off when the message should just sit in the field.
            </span>
          </div>

          <label className="block rounded-md border border-border p-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Shortcut first (optional)</span>
            <input
              value={fields.hotkey}
              onChange={(event) => set("hotkey", event.target.value)}
              placeholder="WINDOWS+R"
              spellCheck={false}
              autoComplete="off"
              className="mt-1.5 w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[12px] text-foreground outline-none transition-colors focus:border-foreground"
            />
            <span className="mt-1.5 block text-[10.5px] leading-snug text-muted-foreground">
              Keys pressed together before the message, joined with +: WINDOWS+R opens Run, CMD+SPACE
              opens Spotlight, CONTROL+ALT+T a terminal. Leave it blank to only type.
            </span>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {NUMBER_FIELDS.map((field) => (
            <label key={field.key} className="block rounded-md border border-border p-3">
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                  {field.label}
                </span>
                <span className="text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground">{field.unit}</span>
              </span>
              <input
                type="number"
                min="0"
                step={field.key === "repeatCount" ? "1" : "0.01"}
                value={fields[field.key]}
                onChange={(event) => set(field.key, event.target.value)}
                className="mt-1.5 w-full rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-[12px] text-foreground outline-none transition-colors focus:border-foreground"
              />
              <span className="mt-1.5 flex flex-wrap gap-1">
                {field.presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => set(field.key, preset.value)}
                    className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                      fields[field.key] === preset.value
                        ? "border-foreground text-foreground"
                        : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </span>
              <span className="mt-1.5 block text-[10.5px] leading-snug text-muted-foreground">{field.explain}</span>
            </label>
          ))}
        </div>

        {error && <p className="text-[11.5px] text-destructive">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-foreground bg-foreground px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          <Wand2 className="h-4 w-4" />
          Build code.py from these fields
        </button>
      </div>
    </form>
  );
}