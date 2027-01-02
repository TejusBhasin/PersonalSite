// Text tabs, not pills. One active underline, the rest muted.
export default function FilterTabs({ options = [], value, onChange, className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 ${className}`} role="tablist">
      {options.map((option) => {
        const key = typeof option === "string" ? option : option.value;
        const label = typeof option === "string" ? option : option.label;
        const active = key === value;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={`nav-link ${active ? "nav-link-active" : ""}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}