import { ArrowRight, Globe, Router, Server } from "lucide-react";

const FLOW = ["Pico W joins your WiFi", "asks the payload URL", "URL answers with JSON", "Pico types it"];

const ANSWERS = [
  {
    icon: Router,
    question: "Can't the Pico have its own URL, since it has WiFi?",
    answer:
      "WiFi makes the board a client, not a server. Your router gives it a private address such as 192.168.1.42 that only exists inside your network, and it blocks connections arriving from the internet, so there is no public address to point at. To be reachable it would have to run a small server itself and you would open it over plain http from the same WiFi: a different design (you push to the board instead of the board asking) and not what this kit generates.",
  },
  {
    icon: Globe,
    question: "So what goes in the field?",
    answer:
      "Any https:// address that answers with JSON, for example {\"text\": \"hello\", \"enter\": true}. The generated code speaks TLS, so plain http:// will not connect. Easiest start: a public GitHub repo with a command.json in it, using the raw link. Edit that file and the next poll types the new command.",
  },
  {
    icon: Server,
    question: "Why does it ask instead of listen?",
    answer:
      "Asking works from any network with no port forwarding, no static IP and no certificate on the board, and it keeps working when you move it to another machine or WiFi.",
  },
];

export default function PayloadExplainer() {
  return (
    <div className="border-t border-border p-5">
      <p className="eyebrow">The payload URL</p>
      <h3 className="display mt-3 text-xl text-foreground sm:text-2xl">Who talks to whom</h3>
      <p className="mt-3 max-w-2xl text-[12.5px] leading-relaxed text-muted-foreground">
        The board never receives a connection. It joins your WiFi and then keeps asking one address,
        “anything for me?”. The payload URL is that address: whatever answers it decides what gets
        typed on the target machine.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {FLOW.map((step, index) => (
          <span key={step} className="flex items-center gap-2">
            <span className="rounded-full border border-border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground">
              {step}
            </span>
            {index < FLOW.length - 1 && <ArrowRight className="h-3 w-3 text-muted-foreground" />}
          </span>
        ))}
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-3">
        {ANSWERS.map((item) => (
          <div key={item.question} className="rounded-lg border border-border bg-background/40 p-3.5">
            <dt className="flex items-start gap-2 text-[11.5px] font-semibold leading-snug text-foreground">
              <item.icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {item.question}
            </dt>
            <dd className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}