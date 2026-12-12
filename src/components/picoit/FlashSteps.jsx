import { Download } from "lucide-react";

// The flashing path the PicoDucky kit uses, spelled out for the selected board.
export default function FlashSteps({ board }) {
  const steps = [
    "Hold BOOTSEL and plug the board in. A drive called RPI-RP2 appears.",
    `Drop the CircuitPython UF2 for the ${board.name} on it: adafruit-circuitpython-${board.uf2}-en_US-<version>.uf2`,
    "The drive comes back as CIRCUITPY. Copy code.py and any other generated files to the root, and third-party libraries into lib/.",
    "Unplug, replug: the board mounts on the target machine as a USB keyboard and runs code.py on boot.",
  ];

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <p className="eyebrow">Flash it</p>
      <ol className="mt-3 space-y-2.5">
        {steps.map((step, index) => (
          <li key={index} className="flex gap-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-border text-[9px] font-bold text-foreground">
              {index + 1}
            </span>
            <span className="break-words">{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
        Board stuck on an old or half-flashed image? Copy universal_flash_nuke.uf2 first, then flash
        CircuitPython again.
      </p>
      <a
        href="/picoit/universal_flash_nuke.uf2"
        download
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground"
      >
        <Download className="h-3.5 w-3.5" />
        Download nuke UF2
      </a>
    </section>
  );
}