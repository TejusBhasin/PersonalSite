import { Wifi, Terminal, FileCog } from "lucide-react";
import PayloadExplainer from "./PayloadExplainer";

const PICKS = [
  {
    name: "Board",
    what: "The Pico you actually own. The W boards can join WiFi; the plain ones type over USB only.",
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
    put: "Wait 3 seconds, open Notepad, type three lines, press Enter.",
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

const CONNECT = [
  "Flash the nuke UF2, then CircuitPython, using the steps on the left. The drive comes back as CIRCUITPY.",
  "Copy code.py and settings.toml to the root of CIRCUITPY. Put adafruit_hid in CIRCUITPY/lib. WiFi needs no extra library: it uses what CircuitPython ships with.",
  "Open settings.toml, fill in your WiFi name, password and payload URL, and save. The board reloads itself on save.",
  "Watch the serial console (Thonny, or screen /dev/tty.usbmodem* 115200) until it prints that WiFi is connected and shows the IP.",
  "Unplug it, plug it into the target machine. It enumerates as a USB keyboard and starts code.py on boot.",
];

export default function FieldGuide({ board }) {
  return (
    <section className="mt-8 rounded-lg border border-border bg-card">
      <div className="border-b border-border p-5">
        <p className="eyebrow">Fields, explained</p>
        <h2 className="display mt-3 text-2xl text-foreground sm:text-3xl">What each box wants</h2>
        <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
          Three choices here, then a few values you type onto the board. Nothing is sent anywhere: the
          board does the work, and every value below lives in a plain text file on its own drive.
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
            <FileCog className="h-3.5 w-3.5" />
            settings.toml on the board
          </p>
          {board?.wifi ? (
            <>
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
            </>
          ) : (
            <p className="mt-4 flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
              <Wifi className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              The {board?.name ?? "selected board"} has no radio, so there is no settings.toml and no
              payload URL: it types over USB only. Pick a Pico W or Pico 2 W for the remote interface.
            </p>
          )}
        </div>
      </div>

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