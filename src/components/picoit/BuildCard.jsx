import { useState } from "react";
import { Check, Copy, Download, FolderDown } from "lucide-react";
import { downloadKit } from "@/lib/picoit/kit";
import { readSettings, saveSettings, withSavedSettings, writeSetting } from "@/lib/picoit/settings";
import SettingsFill from "./SettingsFill";

const OS_LABEL = {
  windows: "Windows",
  macos: "MacOS",
  linux: "Linux",
  chromeos: "ChromeOS",
  any: "AnyOS",
};

export default function BuildCard({ result, board, os }) {
  const [files, setFiles] = useState(() =>
    (result.files || []).map((entry) =>
      entry.path === "settings.toml" ? { ...entry, content: withSavedSettings(entry.content) } : entry
    )
  );
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [packing, setPacking] = useState(false);
  const [kitError, setKitError] = useState("");
  const file = files[Math.min(active, files.length - 1)];

  const copy = async () => {
    if (!file) return;
    await navigator.clipboard.writeText(file.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    if (!file) return;
    const blob = new Blob([file.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.path.split("/").pop() || "code.py";
    link.click();
    URL.revokeObjectURL(url);
  };

  const updateSetting = (key, value) => {
    setFiles((prev) =>
      prev.map((entry) => {
        if (entry.path !== "settings.toml") return entry;
        const content = writeSetting(entry.content, key, value);
        saveSettings(readSettings(content));
        return { ...entry, content };
      })
    );
  };

  const settingsFile = files.find((entry) => entry.path === "settings.toml");

  const pack = async () => {
    if (!board) return;
    setKitError("");
    setPacking(true);
    try {
      await downloadKit({ board, os, result: { ...result, files } });
    } catch (error) {
      setKitError(error.message || "The kit could not be packed.");
    } finally {
      setPacking(false);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-lg border border-border bg-card">
      <div className="border-b border-border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-[14px] font-semibold text-foreground">{result.title}</h3>
          <span className="rounded-full border border-border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {result.payload_type}
          </span>
        </div>
        {result.summary && (
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{result.summary}</p>
        )}
      </div>

      {settingsFile && (
        <SettingsFill content={settingsFile.content} onChange={updateSetting} />
      )}

      {files.length > 1 && (
        <div className="flex flex-wrap gap-1 border-b border-border bg-secondary/40 px-2 py-2">
          {files.map((entry, index) => (
            <button
              key={entry.path}
              type="button"
              onClick={() => setActive(index)}
              className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                index === active ? "bg-background text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {entry.path}
            </button>
          ))}
        </div>
      )}

      <div className="relative">
        <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/30 px-3 py-2">
          <span className="font-mono text-[11px] text-muted-foreground">{file?.path}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={download}
              className="inline-flex items-center gap-1.5 rounded border border-border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
            >
              <Download className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>
        <pre className="tb-scroll max-h-[440px] select-text overflow-auto whitespace-pre bg-background p-4 font-mono text-[11.5px] leading-[1.65] text-foreground/90">
          {file?.content}
        </pre>
      </div>

      {(result.libraries?.length > 0 || result.notes?.length > 0) && (
        <div className="space-y-2 border-t border-border p-4">
          {result.libraries?.length > 0 && (
            <p className="text-[11.5px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Libraries in lib/: </span>
              {result.libraries.join(", ")}
            </p>
          )}
          {result.notes?.map((note, index) => (
            <p key={index} className="text-[11.5px] leading-relaxed text-muted-foreground">
              <span className="tneon-2">▸ </span>
              {note}
            </p>
          ))}
        </div>
      )}

      <div className="border-t border-border p-4">
        <button
          type="button"
          onClick={pack}
          disabled={packing || !board}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-foreground bg-foreground px-4 py-3 text-[10.5px] font-bold uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          <FolderDown className="h-4 w-4" />
          {packing ? "Packing the kit…" : "Download full kit + instructions"}
        </button>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          One folder, everything needed: the nuke UF2, CircuitPython for the {board?.name ?? "board"},
          this code, lib/adafruit_hid, and step-by-step instructions for {OS_LABEL[os] || "AnyOS"}.
        </p>
        {kitError && <p className="mt-2 text-[11px] text-destructive">{kitError}</p>}
      </div>
    </div>
  );
}