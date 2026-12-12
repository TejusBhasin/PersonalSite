import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUp, Lock } from "lucide-react";
import { PRESETS } from "@/lib/picoit/presets";
import BuildCard from "./BuildCard";

export default function PicoChat({ messages, busy, onSend, signedIn, checkingAuth, board, os }) {
  const [draft, setDraft] = useState("");
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, busy]);

  const submit = (value) => {
    const text = (value ?? draft).trim();
    if (!text || busy || signedIn === false) return;
    setDraft("");
    onSend(text);
  };

  const presets = PRESETS.filter((preset) => !preset.wifi || board.wifi);

  return (
    <div className="flex min-h-[600px] flex-col rounded-lg border border-border bg-card/40">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <p className="eyebrow">Build with PicoIt</p>
        <span className="font-mono text-[10.5px] text-muted-foreground">
          {board.name} · {board.boardId}
        </span>
      </div>

      <div className="tb-scroll flex-1 space-y-4 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="space-y-4">
            <div>
              <h2 className="display text-2xl text-foreground sm:text-3xl">What should it do?</h2>
              <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted-foreground">
                Describe the job, the machine it plugs into, and how it should behave. You get a
                complete code.py for the {board.name}, ready to drop on the CIRCUITPY drive.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => submit(preset.prompt)}
                  disabled={signedIn === false}
                  className="rounded-full border border-border px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:opacity-50"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) =>
          message.role === "user" ? (
            <div key={index} className="flex justify-end">
              <p className="max-w-[85%] rounded-lg bg-secondary px-3.5 py-2.5 text-[13px] leading-relaxed text-foreground">
                {message.text}
              </p>
            </div>
          ) : (
            <div key={index}>
              {message.result ? (
                <BuildCard result={message.result} board={board} os={os} />
              ) : (
                <p className={`text-[12.5px] leading-relaxed ${message.failed ? "text-destructive" : "text-muted-foreground"}`}>
                  {message.text}
                </p>
              )}
            </div>
          )
        )}

        {busy && (
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
            <span className="h-3 w-3 animate-spin rounded-full border border-muted-foreground border-t-transparent" />
            Writing code.py for the {board.name}…
          </div>
        )}

        <div ref={bottom} />
      </div>

      {signedIn === false ? (
        <div className="border-t border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <Lock className="h-3.5 w-3.5" />
              Sign in to generate builds.
            </p>
            <Link
              to="/Login?returnTo=/picoit"
              className="pill !px-5 !py-2.5 text-[10.5px]"
            >
              Sign in
            </Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="border-t border-border p-3"
        >
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              placeholder="Tell it what the board should do, and on which OS…"
              className="tb-scroll max-h-40 min-h-[54px] w-full resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] leading-relaxed text-foreground outline-none transition-colors focus:border-foreground"
            />
            <button
              type="submit"
              disabled={busy || checkingAuth || !draft.trim()}
              aria-label="Generate build"
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-md border border-foreground bg-foreground text-background transition-opacity hover:opacity-85 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-[10.5px] text-muted-foreground">
            For hardware you own. Authorized testing only.
          </p>
        </form>
      )}
    </div>
  );
}