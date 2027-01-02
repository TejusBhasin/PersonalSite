import { Search } from "lucide-react";

export default function SearchField({ value, onChange, placeholder = "Search", className = "" }) {
  return (
    <div className={`relative w-full max-w-sm ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full border border-border bg-transparent pl-9 pr-3 text-[13px] text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-foreground/40"
      />
    </div>
  );
}