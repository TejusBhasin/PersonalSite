import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Github, Linkedin, Lock, Mail, Phone } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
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
  const { user } = useAuth();
  const [links, setLinks] = useState([]);
  const signedIn = Boolean(user?.email);
  // The email and number are only for signed-in visitors, same as the contact block.
  const login = () => base44.auth.redirectToLogin(window.location.href);

  useEffect(() => {
    base44.entities.SiteLink.list("sort_order", 100)
      .then((rows) => setLinks(rows.filter((r) => r.visible !== false)))
      .catch(() => setLinks([]));
  }, []);

  return (
    <footer className="bp-grid border-t border-border bg-background px-5 py-14 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="display text-[clamp(1.9rem,9vw,4.5rem)] text-foreground">
              {texts?.brand_name ?? "Tejus Bhasin"}
            </p>
            <p className="eyebrow mt-5">{texts?.brand_status ?? "Horace Mann School · Class of 2032"}</p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {LINKS.map((item) => {
                const gated = !signedIn && (item.label === "Email" || item.label === "Call / Text");
                if (gated) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={login}
                      title="Log in for contact info"
                      className="eyebrow inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                }
                return (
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
                );
              })}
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
            {signedIn ? (
              <a href={VCF} target="_blank" rel="noopener noreferrer" className="eyebrow transition-colors hover:text-foreground">
                {texts?.contact_label_save ?? "Save My Contact"}
              </a>
            ) : (
              <button type="button" onClick={login} className="eyebrow inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
                <Lock className="h-3 w-3" />
                {texts?.contact_label_save ?? "Save My Contact"}
              </button>
            )}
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