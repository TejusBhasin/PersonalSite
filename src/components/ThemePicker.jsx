import { Check, Palette } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import useSiteTheme from "@/hooks/useSiteTheme";

// Three looks. The swatch colours are the same values index.css gives each palette, so the
// picker shows what it will do before it does it.
const THEMES = [
  { id: "default", label: "Default", note: "Black and white", swatch: "#000000", line: "#ffffff" },
  { id: "boba", label: "Boba", note: "Cream and berry", swatch: "#fbf6ef", line: "#a04e6c" },
  { id: "blueprint", label: "Blueprint", note: "Drafting paper", swatch: "#0c2745", line: "#7fd6f0" },
];

export default function ThemePicker({ className = "" }) {
  const { skin, setSkin } = useSiteTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Change theme"
          title="Theme"
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-foreground ${className}`}
        >
          <Palette className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel className="eyebrow text-[10px]">Theme</DropdownMenuLabel>
        {THEMES.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            onSelect={() => setSkin(theme.id)}
            className="flex items-center gap-3 py-2"
          >
            <span
              className="h-4 w-4 shrink-0 rounded-full border"
              style={{ backgroundColor: theme.swatch, borderColor: theme.line }}
            />
            <span className="flex flex-1 flex-col leading-tight">
              <span className="text-[12px] font-medium text-foreground">{theme.label}</span>
              <span className="text-[10px] text-muted-foreground">{theme.note}</span>
            </span>
            {skin === theme.id && <Check className="h-3.5 w-3.5 shrink-0 text-foreground" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}