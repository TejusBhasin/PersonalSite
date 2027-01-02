import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { base44 } from "@/api/base44Client";
import ProjectPreview from "@/components/projects/ProjectPreview";

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export default function ProjectDetail() {
  const { slug } = useParams();
  const [project, setProject] = useState(undefined); // undefined = loading, null = not found

  useEffect(() => {
    setProject(undefined);
    base44.entities.Project.filter({ slug })
      .then((rows) => setProject(rows[0] || null))
      .catch(() => setProject(null));
  }, [slug]);

  if (project === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-foreground">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">404</p>
        <h1 className="font-display text-2xl">Project not found</h1>
        <Link to="/" className="btn-outline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>
      </div>
    );
  }

  const blocks = [
    { label: "What it does", body: project.summary },
    { label: "Why I built it", body: project.why },
    { label: "How it works", body: project.description },
  ].filter((block) => block.body);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto w-full max-w-[1080px] px-5 pb-24 pt-8 sm:px-8 lg:px-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>

        <header className="mt-10 grid gap-8 border-b border-border pb-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {hostOf(project.url)}
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.2rem)] leading-[1.02] tracking-[-0.03em]">
              {project.name}
            </h1>
            {project.tagline && (
              <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
                {project.tagline}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href={project.url} target="_blank" rel="noopener noreferrer" className="btn-solid">
              Visit
              <ArrowUpRight className="h-3 w-3" />
            </a>
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <Github className="h-3.5 w-3.5" />
                Source
              </a>
            )}
          </div>
        </header>

        <div className="mt-8 border border-border">
          {project.embed_url ? (
            <iframe
              src={project.embed_url}
              title={`${project.name} presentation`}
              loading="lazy"
              allow="fullscreen"
              className="aspect-video w-full"
            />
          ) : (
            <ProjectPreview project={project} className="w-full" />
          )}
        </div>

        {(project.skills || []).length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-2">
            {(project.skills || []).map((skill) => (
              <li
                key={skill}
                className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground"
              >
                {skill}
              </li>
            ))}
          </ul>
        )}

        {blocks.map((block) => (
          <section
            key={block.label}
            className="grid gap-3 border-t border-border py-8 lg:grid-cols-[152px_minmax(0,1fr)] lg:gap-14"
          >
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              {block.label}
            </h2>
            <p className="max-w-[72ch] text-[15px] leading-[1.75] text-foreground/85">{block.body}</p>
          </section>
        ))}

        {project.readme && (
          <section className="grid gap-3 border-t border-border py-8 lg:grid-cols-[152px_minmax(0,1fr)] lg:gap-14">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Readme
            </h2>
            <div className="max-w-[78ch] text-[14px] leading-relaxed text-foreground/80 [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4 [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12px] [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:font-display [&_h1]:text-xl [&_h2]:mb-2 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-lg [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-[14px] [&_h3]:font-medium [&_img]:my-4 [&_img]:max-w-full [&_img]:border [&_img]:border-border [&_li]:mb-1 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mb-4 [&_pre]:mb-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-5">
              <ReactMarkdown
                urlTransform={(url) => {
                  if (/^(https?:|mailto:|#|data:)/i.test(url)) return url;
                  const match = (project.github_url || "").match(/github\.com\/([^/]+)\/([^/]+)/);
                  if (!match) return url;
                  return `https://raw.githubusercontent.com/${match[1]}/${match[2]}/HEAD/${url.replace(/^\.?\//, "")}`;
                }}
              >
                {project.readme}
              </ReactMarkdown>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}