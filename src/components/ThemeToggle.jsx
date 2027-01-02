import { Moon, Sun } from "lucide-react";
import useSiteTheme from "@/hooks/useSiteTheme";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggle } = useSiteTheme();
  const light = theme === "light";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
      title={light ? "Dark mode" : "Light mode"}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-transparent text-muted-foreground transition-colors hover:border-border hover:text-foreground ${className}`}
    >
      {light ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}