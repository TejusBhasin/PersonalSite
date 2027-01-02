import { useEffect, useState } from "react";
import { Github } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { base44 } from "@/api/base44Client";
import PageShell from "@/components/site/PageShell";

export default function Devlog() {
  const [entries, setEntries] = useState(null);

  useEffect(() => {
    base44.entities.Devlog.list("-created_date", 50)
      .then((rows) => setEntries(rows.filter((e) => e.visible !== false)))
      .catch(() => setEntries([]));
  }, []);

  return (
    <PageShell eyebrow="Weekly" title="Devlog" lede="What I shipped this week, straight from my GitHub.">
      {entries === null ? (
        <div className="border-t border-border">
          {[0, 1, 2].map((key) => (
            <div key={key} className="border-b border-border py-8">
              <div className="h-4 w-1/3 animate-pulse bg-muted" />
              <div className="mt-3 h-3 w-2/3 animate-pulse bg-muted" />
              <div className="mt-2 h-3 w-1/2 animate-pulse bg-muted" />
            </div>
          ))}
        </div>
      ) : entries.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">
          No devlog entries yet. Check back after the next weekly sync.
        </p>
      ) : (
        <div className="border-t border-border">
          {entries.map((entry) => (
            <article key={entry.id} className="border-b border-border py-8">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <h2 className="font-display text-[19px] leading-snug text-foreground">{entry.title}</h2>
                {entry.week_of && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {entry.week_of}
                  </span>
                )}
              </div>

              {(entry.repos || []).length > 0 && (
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                  {entry.repos.map((repo) => (
                    <a
                      key={repo}
                      href={`https://github.com/TejusBhasin/${repo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Github className="h-3 w-3" />
                      {repo}
                    </a>
                  ))}
                </div>
              )}

              <div className="mt-4 max-w-[76ch] text-[14.5px] leading-[1.75] text-foreground/80 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:font-display [&_h1]:text-xl [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-lg [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-[14px] [&_h3]:font-medium [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
                <ReactMarkdown>{entry.content}</ReactMarkdown>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
}