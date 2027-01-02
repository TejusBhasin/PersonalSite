import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";
import useSiteTexts from "@/hooks/useSiteTexts";
import ThemeToggle from "@/components/ThemeToggle";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/rss", label: "Feed" },
  { to: "/devlog", label: "Devlog" },
  { to: "/photo-album", label: "Gallery" },
  { to: "/tools", label: "Tools" },
];

const ELSEWHERE = [
  { href: "https://www.linkedin.com/in/tejusbhasin/", label: "LinkedIn" },
  { href: "https://github.com/TejusBhasin", label: "GitHub" },
  { href: "mailto:tejusbhasin17@gmail.com", label: "Email" },
];

export default function Header() {
  const texts = useSiteTexts();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-background/85 backdrop-blur-sm transition-colors duration-200 ${
        scrolled ? "border-border" : "border-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center gap-8 px-5 sm:px-8 lg:px-10">
        <Link
          to="/"
          className="shrink-0 font-display text-[15.5px] leading-none tracking-[-0.01em] text-foreground"
        >
          {texts?.brand_name ?? "Tejus Bhasin"}
        </Link>

        <nav className="hidden items-center gap-5 md:flex" aria-label="Primary">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />
          <a href="mailto:tejusbhasin17@gmail.com" className="btn-solid hidden h-8 sm:inline-flex">
            Contact
          </a>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border text-foreground md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
            </SheetTrigger>

            <SheetContent side="right" className="w-full border-l border-border bg-background p-0 sm:w-[340px]">
              <SheetTitle className="sr-only">Navigation</SheetTitle>

              <div className="flex h-14 items-center justify-between border-b border-border px-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Menu
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex flex-col" aria-label="Site">
                {NAV.map((item, index) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-baseline gap-4 border-b border-border px-5 py-4 transition-colors ${
                        isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      }`
                    }
                  >
                    <span className="font-mono text-[10px] tabular-nums text-muted-foreground/60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[20px] leading-none">{item.label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="px-5 py-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  Elsewhere
                </p>
                <div className="mt-3 flex flex-col gap-2.5">
                  {ELSEWHERE.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13.5px] text-foreground/85 transition-colors hover:text-foreground"
                    >
                      {item.label}
                      <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}