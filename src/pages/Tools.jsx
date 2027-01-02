import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TOOLS, TOOL_CATEGORIES } from "@/lib/tools";
import PageShell from "@/components/site/PageShell";
import SearchField from "@/components/site/SearchField";
import FilterTabs from "@/components/site/FilterTabs";

export default function Tools() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const needle = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      TOOLS.filter((t) => {
        const inCat = cat === "All" || t.category === cat;
        const inQuery =
          !needle ||
          t.name.toLowerCase().includes(needle) ||
          t.description.toLowerCase().includes(needle) ||
          t.category.toLowerCase().includes(needle);
        return inCat && inQuery;
      }),
    [needle, cat]
  );

  return (
    <PageShell
      eyebrow={`${TOOLS.length} utilities`}
      title="Tools"
      lede="No accounts, no installs. Most run entirely in the browser."
      wide
    >
      <div className="flex flex-col gap-4 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
        <SearchField value={query} onChange={setQuery} placeholder="Search tools" />
        <FilterTabs options={TOOL_CATEGORIES} value={cat} onChange={setCat} />
      </div>

      {filtered.length === 0 ? (
        <p className="py-8 text-[13px] text-muted-foreground">No tools match “{query}”.</p>
      ) : (
        <ul className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10">
          {filtered.map((tool) => (
            <li key={tool.id} className="border-b border-border">
              <Link
                to={`/tools/${tool.id}`}
                className="group flex items-center gap-4 py-3.5 transition-colors hover:bg-secondary/40"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-medium text-foreground">{tool.name}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-muted-foreground">
                    {tool.description}
                  </span>
                </span>
                <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground lg:block">
                  {tool.category}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}