import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";

export default function BuildCard({ result }) {
  const files = result.files || [];
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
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
    </div>
  );
}