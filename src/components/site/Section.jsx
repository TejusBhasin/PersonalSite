// One rhythm for the whole site: a fixed-width label rail on the left, content on the right.
// Every home section uses it, so spacing, alignment and heading weight never drift.
export default function Section({ id, label, action, children, className = "" }) {
  return (
    <section id={id} className={`border-t border-border ${className}`}>
      <div className="mx-auto grid w-full max-w-[1200px] gap-8 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[152px_minmax(0,1fr)] lg:gap-14 lg:px-10">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <h2 className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </h2>
          {action ? <div className="mt-3">{action}</div> : null}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}