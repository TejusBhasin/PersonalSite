import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import useSiteTexts from "@/hooks/useSiteTexts";
import LegalLinks from "@/components/LegalLinks";

const VCF =
  "https://www.dropbox.com/scl/fi/vb09njziv6wd1blatztcc/Tejus-Bhasin.vcf?rlkey=syd87jms8g7hmpb8ii29a0q0u&st=a7qhdg09&dl=1";

const SITE = [
  { to: "/", label: "Home" },
  { to: "/rss", label: "Feed" },
  { to: "/devlog", label: "Devlog" },
  { to: "/photo-album", label: "Gallery" },
  { to: "/tools", label: "Tools" },
];

const ELSEWHERE = [
  { href: "https://www.linkedin.com/in/tejusbhasin/", label: "LinkedIn" },
  { href: "https://github.com/TejusBhasin", label: "GitHub" },
  { href: "mailto:tejusbhasin17@gmail.com", label: "Email" },
  { href: "tel:9142676083", label: "Call / text" },
];

export default function Footer() {
  const texts = useSiteTexts();
  const [links, setLinks] = useState([]);

  useEffect(() => {
    base44.entities.SiteLink.list("sort_order", 100)
      .then((rows) => setLinks(rows.filter((r) => r.visible !== false)))
      .catch(() => setLinks([]));
  }, []);

  const linkClass =
    "inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground";

  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr] lg:px-10">
        <div>
          <p className="font-display text-[17px] leading-tight text-foreground">
            {texts?.brand_name ?? "Tejus Bhasin"}
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {texts?.brand_status ?? "Horace Mann School · Class of 2032"}
          </p>
        </div>

        <nav aria-label="Site">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Site</p>
          <ul className="mt-3 space-y-2">
            {SITE.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Elsewhere</p>
          <ul className="mt-3 space-y-2">
            {ELSEWHERE.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {item.label}
                </a>
              </li>
            ))}
            {links.map((link) => (
              <li key={link.id}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <a href={VCF} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {texts?.contact_label_save ?? "Save contact"}
              </a>
            </li>
            <li>
              <a
                href="https://github.com/TopGamerTJ-TJ/PersonalSite"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                Source
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8 lg:px-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            © {new Date().getFullYear()} {texts?.brand_name ?? "Tejus Bhasin"}
          </p>
          <LegalLinks className="justify-start" />
        </div>
      </div>
    </footer>
  );
}