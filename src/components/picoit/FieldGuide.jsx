import { Terminal, FileCode2, FileCog, Wifi } from "lucide-react";
import PayloadExplainer from "./PayloadExplainer";

const PICKS = [
  {
    name: "Build type",
    what: "Offline writes the payload into code.py. WiFi remote makes the board fetch it from a URL.",
    put: "Offline when it must work with no network; WiFi remote when you want to change the text without reflashing.",
  },
  {
    name: "Board",
    what: "The Pico you actually own. The W boards can do both; the plain ones type over USB only.",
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
    put: "Type three lines, press Enter, repeat every 10 seconds.",
  },
];

const OFFLINE_FIELDS = [
  {
    key: "PAYLOAD",
    what: "The exact text the board types, baked into the file.",
    put: 'Your own sentence inside the quotes. \\n inside the string is a new line.',
  },
  {
    key: "PRESS_ENTER",
    what: "Whether Enter is pressed after the text.",
    put: "True or False.",
  },
  {
    key: "TYPE_DELAY",
    what: "How long each key is held down.",
    put: "0.02 is the safe default.",
  },
  {
    key: "KEY_GAP",
    what: "The pause between one character and the next.",
    put: "0.02 to start; raise it if the target app misses letters.",
  },
  {
    key: "REPEAT_DELAY",
    what: "How long it waits before typing the payload again.",
    put: "10.0 for a ten second cycle.",
  },
  {
    key: "REPEAT_COUNT",
    what: "How many passes to type before it stops.",
    put: "0 repeats forever; 1 types once.",
  },
  {
    key: "HOTKEY",
    what: "Optional shortcut pressed before the text, for builds that open an app first.",
    put: "Only appears when the build needs it, e.g. [Keycode.WINDOWS, Keycode.R].",
  },
];

const SETTINGS_FIELDS = [
  {
    key: "CIRCUITPY_WIFI_SSID",
    what: "Your WiFi network name.",
    put: "Exactly as it is spelled, case included. The Pico W radio is 2.4 GHz only, so a 5 GHz-only network never appears.",
  },
  {
    key: "CIRCUITPY_WIFI_PASSWORD",
    what: "That network's password.",
    put: 'Leave "" for an open network.',
  },
  {
    key: "PICOIT_PAYLOAD_URL",
    what: "The payload URL: the full address the board fetches to receive its next commands.",
    put: "https://your-server.example/api/next-command \u2014 a real https:// endpoint that answers with JSON. Not a web page you open in a browser.",
  },
  {
    key: "PICOIT_AUTH_TOKEN",
    what: "Optional shared secret for that endpoint.",
    put: 'Sent as "Authorization: Bearer <token>". Leave "" on a trusted local network.',
  },
  {
    key: "PICOIT_POLL_SECONDS",
    what: "How often the board asks for new commands.",
    put: "10 is a sane default; 2 to 5 if you want it responsive.",
  },
];

const TOML = `# CIRCUITPY/settings.toml - values in quotes, no trailing commas
CIRCUITPY_WIFI_SSID = "my-network"
CIRCUITPY_WIFI_PASSWORD = "my-password"
PICOIT_PAYLOAD_URL = "https://your-server.example/api/next-command"
PICOIT_AUTH_TOKEN = ""
PICOIT_POLL_SECONDS = "10"`;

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
  "Copy code.py to the root of CIRCUITPY. Put adafruit_hid in CIRCUITPY/lib. A WiFi remote build also gets settings.toml.",
  "Offline: edit the block at the top of code.py (PAYLOAD and the timings). WiFi remote: fill in settings.toml with your WiFi name, password and payload URL.",
  "Eject the drive, then unplug the board.",
  "Plug it into the target machine. It enumerates as a USB keyboard and starts code.py on boot.",
];

export default function FieldGuide({ board }) {
  return (
    <section className="mt-8 rounded-lg border border-border bg-card">
      <div className="border-b border-border p-5">
        <p className="eyebrow">Fields, explained</p>
        <h2 className="display mt-3 text-2xl text-foreground sm:text-3xl">What each box wants</h2>
        <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          A few choices here, then the values at the top of code.py or in settings.toml. Offline builds
          carry the payload in the file; WiFi remote builds fetch it from a URL.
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
            Offline: fields in code.py
          </p>
          <dl className="mt-4 space-y-4">
            {OFFLINE_FIELDS.map((field) => (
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

      {board?.wifi && (
        <div className="grid gap-px border-t border-border bg-border lg:grid-cols-2">
          <div className="bg-card p-5">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
              <FileCog className="h-3.5 w-3.5" />
              WiFi remote: settings.toml
            </p>
            <dl className="mt-4 space-y-4">
              {SETTINGS_FIELDS.map((field) => (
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
              {TOML}
            </pre>
          </div>

          <div className="bg-card p-5">
            <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground">
              <Wifi className="h-3.5 w-3.5" />
              Which one to pick
            </p>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-[11.5px] font-semibold text-foreground">Offline</dt>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                  One file, no WiFi, no server. The text is fixed until you edit code.py, and it works
                  on a machine with no network at all.
                </dd>
              </div>
              <div>
                <dt className="text-[11.5px] font-semibold text-foreground">WiFi remote</dt>
                <dd className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                  The board asks a payload URL every few seconds and types whatever JSON comes back.
                  Change the command without touching the board, but it needs your WiFi and an
                  endpoint that answers with JSON.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {board?.wifi && <PayloadExplainer />}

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
          Nothing in settings.toml is secret to the board: it is readable over USB. Use a token you can
          revoke, and keep the board on a network you control.
        </p>
      </div>
    </section>
  );
}