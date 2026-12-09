import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Github, Linkedin, Mail, Phone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import useSiteTexts from "@/hooks/useSiteTexts";
import LegalLinks from "@/components/LegalLinks";

const LINKS = [
  { href: "https://www.linkedin.com/in/tejusbhasin/", label: "LinkedIn", icon: Linkedin },
  { href: "https://github.com/TejusBhasin", label: "GitHub", icon: Github },
  { href: "mailto:tejusbhasin17@gmail.com", label: "Email", icon: Mail },
  { href: "tel:9142676083", label: "Call / Text", icon: Phone },
];

const VCF =
  "https://www.dropbox.com/scl/fi/vb09njziv6wd1blatztcc/Tejus-Bhasin.vcf?rlkey=syd87jms8g7hmpb8ii29a0q0u&st=a7qhdg09&dl=1";

export default function Footer() {
  const texts = useSiteTexts();
  const [links, setLinks] = useState([]);

  useEffect(() => {
    base44.entities.SiteLink.list("sort_order", 100)
      .then((rows) => setLinks(rows.filter((r) => r.visible !== false)))
      .catch(() => setLinks([]));
  }, []);

  return (
    <footer className="border-t border-border bg-background px-5 py-14 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="display text-[clamp(1.9rem,9vw,4.5rem)] text-foreground">
              {texts?.brand_name ?? "Tejus Bhasin"}
            </p>
            <p className="eyebrow mt-5">{texts?.brand_status ?? "Horace Mann School · Class of 2032"}</p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <a href="mailto:tejusbhasin17@gmail.com" className="link-underline text-base font-medium text-foreground sm:text-lg">
              Get in touch
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  className="eyebrow inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </a>
              ))}
              {links.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow transition-colors hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="hairline my-10" />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="eyebrow">
            © {new Date().getFullYear()} {texts?.brand_name ?? "Tejus Bhasin"}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/rss" className="eyebrow transition-colors hover:text-foreground">
              The Feed
            </Link>
            <a href={VCF} target="_blank" rel="noopener noreferrer" className="eyebrow transition-colors hover:text-foreground">
              {texts?.contact_label_save ?? "Save My Contact"}
            </a>
            <a
              href="https://github.com/TopGamerTJ-TJ/PersonalSite"
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow transition-colors hover:text-foreground"
            >
              Source
            </a>
            <LegalLinks className="justify-start" />
          </div>
        </div>

      </div>
    </footer>
  );
}