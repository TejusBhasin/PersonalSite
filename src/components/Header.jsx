import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import useSiteTexts from "@/hooks/useSiteTexts";
import ThemeToggle from "@/components/ThemeToggle";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/rss", label: "Feed" },
  { to: "/devlog", label: "Devlog" },
  { to: "/photo-album", label: "Gallery" },
  { to: "/tools", label: "Tools" },
];

const EXTERNAL = [
  { href: "https://www.linkedin.com/in/tejusbhasin/", label: "LinkedIn" },
  { href: "https://github.com/TejusBhasin", label: "GitHub" },
];

export default function Header() {
  const texts = useSiteTexts();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const signedIn = Boolean(user?.email);
  // Signing out always lands on the home page.
  const signOut = () => {
    setMenuOpen(false);
    base44.auth.logout("/");
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-200 ${
        scrolled ? "border-border bg-background/90 backdrop-blur-md" : "border-transparent bg-background"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-6">
        <Link to="/" className="display text-[15px] tracking-tight text-foreground sm:text-base">
          {texts?.brand_name ?? "Tejus Bhasin"}
        </Link>

        <nav className="hidden items-center gap-6 sm:flex">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className="eyebrow transition-colors hover:text-foreground">
              {item.label}
            </Link>
          ))}
          {EXTERNAL.map((item) => (
            <a
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
          {signedIn && (
            <button
              type="button"
              onClick={signOut}
              title={user.email}
              className="eyebrow transition-colors hover:text-foreground"
            >
              Sign out
            </button>
          )}
          <ThemeToggle className="!h-9 !w-9" />
          <a href="mailto:tejusbhasin17@gmail.com" className="pill !px-5 !py-2 !text-[10.5px]">
            Contact
          </a>
        </nav>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild className="sm:hidden">
            <button
              type="button"
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full border-l border-border bg-background sm:w-80">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <div className="mt-4 flex items-center justify-between">
              <span className="eyebrow">Menu</span>
              <div className="flex items-center gap-2">
                <ThemeToggle className="!h-9 !w-9" />
                <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <nav className="mt-10 flex flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="display border-b border-border/70 py-4 text-3xl text-foreground"
                >
                  {item.label}
                </Link>
              ))}
              {EXTERNAL.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="display border-b border-border/70 py-4 text-3xl text-foreground"
                >
                  {item.label}
                </a>
              ))}
              <a href="mailto:tejusbhasin17@gmail.com" className="display border-b border-border/70 py-4 text-3xl text-foreground">
                Contact
              </a>
            </nav>

            <div className="mt-8 border-t border-border pt-5">
              {signedIn ? (
                <>
                  <p className="break-all text-[11.5px] text-muted-foreground">{user.email}</p>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-3 inline-flex items-center gap-2 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/Login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
                >
                  Log in
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}