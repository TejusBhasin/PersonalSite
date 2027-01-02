// The facts that used to live in a card and in the About copy, stated once, side by side.
export default function IdentityBand({ status = "", interests = [] }) {
  const [school, ...rest] = status.split("·").map((part) => part.trim());
  const years = (status.match(/\d{4}/) || [])[0];

  return (
    <div className="border-y border-border">
      <div className="mx-auto grid w-full max-w-[1200px] divide-y divide-border px-5 sm:grid-cols-[1fr_1.4fr] sm:divide-x sm:divide-y-0 sm:px-8 lg:px-10">
        <div className="py-5 sm:pr-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Education</p>
          <p className="mt-2 text-[14px] text-foreground">{school || "—"}</p>
          {years && (
            <p className="mt-1 font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
              {rest.join(" · ") || `Class of ${years}`}
            </p>
          )}
        </div>

        <div className="py-5 sm:pl-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Focus</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-foreground/80">
            {interests.join(" · ")}
          </p>
        </div>
      </div>
    </div>
  );
}