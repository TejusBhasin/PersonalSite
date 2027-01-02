import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// The chrome every secondary page shares: back link, page identity, optional actions.
export default function PageShell({ eyebrow, title, lede, actions, children, wide = false }) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div
        className={`mx-auto w-full px-5 pb-24 pt-8 sm:px-8 lg:px-10 ${
          wide ? "max-w-[1200px]" : "max-w-[1080px]"
        }`}
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>

        <header className="mt-8 flex flex-wrap items-end justify-between gap-6 border-b border-border pb-6">
          <div className="min-w-0">
            {eyebrow && (
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                {eyebrow}
              </p>
            )}
            <h1 className="mt-3 font-display text-[clamp(2rem,4.4vw,2.9rem)] leading-[1.04] tracking-[-0.03em]">
              {title}
            </h1>
            {lede && (
              <p className="mt-3 max-w-[66ch] text-[14.5px] leading-relaxed text-muted-foreground">{lede}</p>
            )}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>

        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}