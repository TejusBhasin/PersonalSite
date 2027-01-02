import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ProjectPreview from "@/components/projects/ProjectPreview";

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// Work is an index, not a gallery: one row per project with the name, a one-line
// description, the stack, and the two destinations that matter.
export default function WorkIndex() {
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    base44.entities.Project.list("sort_order", 100)
      .then((rows) => setProjects(rows.filter((p) => p.visible !== false)))
      .catch(() => setProjects([]));
  }, []);

  if (projects === null) {
    return (
      <ul className="border-t border-border" aria-busy="true">
        {[0, 1, 2].map((key) => (
          <li key={key} className="flex items-center gap-5 border-b border-border py-4">
            <div className="hidden h-[44px] w-[72px] shrink-0 animate-pulse bg-muted sm:block" />
            <div className="flex-1">
              <div className="h-4 w-1/3 animate-pulse bg-muted" />
              <div className="mt-2 h-3 w-2/3 animate-pulse bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (!projects.length) {
    return <p className="text-[13px] text-muted-foreground">No projects published yet.</p>;
  }

  return (
    <ul className="border-t border-border">
      {projects.map((project) => (
        <li key={project.id} className="group border-b border-border">
          <div className="flex items-center gap-5 py-3.5 transition-colors group-hover:bg-secondary/40">
            <Link to={`/project/${project.slug}`} className="flex min-w-0 flex-1 items-center gap-5">
              <span className="hidden w-[72px] shrink-0 sm:block">
                <ProjectPreview
                  project={project}
                  className="aspect-[16/10] w-full border border-border object-cover"
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-[17px] leading-tight text-foreground underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-current">
                    {project.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                    {hostOf(project.url)}
                  </span>
                </span>

                {project.tagline && (
                  <span className="mt-1 block max-w-[78ch] text-[13.5px] leading-relaxed text-muted-foreground">
                    {project.tagline}
                  </span>
                )}

                {(project.skills || []).length > 0 && (
                  <span className="mt-1.5 block font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground/70">
                    {(project.skills || []).slice(0, 4).join(" / ")}
                  </span>
                )}
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-1">
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.name} source on GitHub`}
                  className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${project.name}`}
                className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              >
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}