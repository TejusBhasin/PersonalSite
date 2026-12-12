import { Terminal, FileCode2 } from "lucide-react";

const PICKS = [
  {
    name: "Board",
    what: "The Pico you actually own. Every board types over USB; nothing here needs WiFi.",
    put: "The exact model printed on the board, e.g. Pico 2 W.",
  },
  {
    name: "Target machine",
    what: "The computer it plugs into. This decides which shortcuts the payload may use.",
    put: "The OS you will test on. \u201cAny\u201d means plain typing and Enter only.",
  },
  {
    name: "What it should do",
    what: "The request box at the bottom right: plain English, one job per build.",
    put: "Wait 3 seconds, open Notepad, type three lines, press Enter, repeat every 10 seconds.",
  },
];

const FIELDS = [
  {
    key: "PAYLOAD",
    what: "The exact text the board types, baked into the file.",
    put: 'Put your own sentence in the quotes. Use \\n inside the string for a new line.',
  },
  {
    key: "PRESS_ENTER",
    what: "Whether Enter is pressed after the text.",
    put: "True or False.",
  },
  {
    key: "TYPE_DELAY",
    what: "How long each key is held down.",
    put: "0.02 is the safe default. Shorten it and keys start dropping.",
  },
  {
    key: "KEY_GAP",
    what: "The pause between one character and the next.",
    put: "0.02 to start. Raise it if the target app misses letters.",
  },
  {
    key: "REPEAT_DELAY",
    what: "How long it waits before typing the payload again.",
    put: "10.0 for a ten second cycle.",
  },
  {
    key: "REPEAT_COUNT",
    what: "How many passes to type before it stops.",
    put: "0 repeats forever; 1 types once and stops.",
  },
  {
    key: "HOTKEY",
    what: "Optional shortcut pressed before the text, for builds that open an app first.",
    put: "Only appears when the build needs it, e.g. [Keycode.WINDOWS, Keycode.R].",
  },
];

const CODE = `# PicoIt - authorized testing on hardware you own.
# ---- EDIT THESE ----
PAYLOAD = "Hello from the Pico"
PRESS_ENTER = True
TYPE_DELAY = 0.02
KEY_GAP = 0.02
REPEAT_DELAY = 10.0
REPEAT_COUNT = 0`;

const CONNECT = [
  "Flash the nuke UF2, then CircuitPython, using the steps on the left. The drive comes back as CIRCUITPY.",
  "Copy code.py to the root of CIRCUITPY. Put adafruit_hid in CIRCUITPY/lib. No other library is needed and nothing is downloaded.",
  "Open code.py and edit the block at the top: PAYLOAD, PRESS_ENTER, the delays and REPEAT_COUNT. Save, and the board reloads itself.",
  "Eject the drive, then unplug the board.",
  "Plug it into the target machine with the window you want it to type into already focused. It enumerates as a USB keyboard and starts code.py on boot.",
];

export default function FieldGuide() {
  return (
    <section className="mt-8 rounded-lg border border-border bg-card">
      <div className="border-b border-border p-5">
        <p className="eyebrow">Fields, explained</p>
        <h2 className="display mt-3 text-2xl text-foreground sm:text-3xl">What each box wants</h2>
        <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          Three choices here, then a few values at the top of code.py. Everything is offline: the
          payload is written into the file, so the board needs no WiFi, no server and no URL.
        </p>
      </div>

      <div className="grid gap-px bg-border lg:grid-cols-2">
        <div className="bg-card p-5">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
            <Terminal className="h-3.5 w-3.5" />
            Picked here
          </p>
          <dl className="mt-4 space-y-4">
            {PICKS.map((field) => (
              <div key={field.name}>
                <dt className="font-mono text-[11.5px] text-foreground">{field.name}</dt>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{field.what}</dd>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-foreground/70">
                  <span className="text-muted-foreground">Put: </span>
                  {field.put}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-card p-5">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
            <FileCode2 className="h-3.5 w-3.5" />
            Fields at the top of code.py
          </p>
          <dl className="mt-4 space-y-4">
            {FIELDS.map((field) => (
              <div key={field.key}>
                <dt className="font-mono text-[11.5px] text-foreground">{field.key}</dt>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">{field.what}</dd>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-foreground/70">
                  <span className="text-muted-foreground">Put: </span>
                  {field.put}
                </dd>
              </div>
            ))}
          </dl>
          <pre className="tb-scroll mt-4 select-text overflow-auto rounded border border-border bg-background p-3 font-mono text-[10.5px] leading-[1.7] text-foreground/85">
            {CODE}
          </pre>
        </div>
      </div>

      <div className="border-t border-border p-5">
        <p className="eyebrow">How to connect</p>
        <ol className="mt-3 grid gap-3 sm:grid-cols-2">
          {CONNECT.map((step, index) => (
            <li key={index} className="flex gap-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-[9px] font-bold text-foreground">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
          Nothing leaves the board: code.py holds the whole payload, so a build keeps working on a
          machine with no network at all.
        </p>
      </div>
    </section>
  );
}