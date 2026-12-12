import { AlertCircle, Check } from "lucide-react";
import { missingFields, presentFields, readSettings } from "@/lib/picoit/settings";

// The generated settings.toml as a small form: anything still blank is called out here and
// typing it writes straight into the file that ships in the kit.
export default function SettingsFill({ content, onChange }) {
  const values = readSettings(content);
  const fields = presentFields(content);
  const missing = missingFields(content);

  if (fields.length === 0) return null;

  return (
    <div className="border-b border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="eyebrow">settings.toml</p>
        {missing.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-foreground">
            <AlertCircle className="h-3 w-3" />
            {missing.length} still empty
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
            <Check className="h-3 w-3" />
            Ready to flash
          </span>
        )}
      </div>

      <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
        {missing.length > 0
          ? `${missing.map((field) => field.label).join(", ")} ${
              missing.length === 1 ? "is" : "are"
            } blank. Fill ${missing.length === 1 ? "it" : "them"} in here and the kit downloads already configured.`
          : "Every value is set, so the kit downloads ready to copy across."}
      </p>

      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {fields.map((field) => {
          const value = values[field.key] || "";
          const empty = !field.optional && !value.trim();
          return (
            <label key={field.key} className="block">
              <span className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                {field.label}
                {empty && <span className="text-foreground">empty</span>}
              </span>
              <input
                value={value}
                onChange={(event) => onChange(field.key, event.target.value)}
                placeholder={field.placeholder}
                spellCheck={false}
                autoComplete="off"
                className={`mt-1 w-full rounded-md border bg-background px-3 py-2 font-mono text-[12px] text-foreground outline-none transition-colors focus:border-foreground ${
                  empty ? "border-foreground/60" : "border-border"
                }`}
              />
              <span className="mt-1 block text-[10.5px] leading-snug text-muted-foreground">{field.hint}</span>
              {field.note && (
                <span className="mt-1 block text-[10.5px] leading-snug text-foreground">{field.note}</span>
              )}
              {field.suggestions && (
                <span className="mt-1.5 flex flex-wrap gap-1">
                  {field.suggestions.map((suggestion) => (
                    <button
                      key={suggestion.label}
                      type="button"
                      onClick={() => onChange(field.key, suggestion.value)}
                      className="rounded-full border border-border px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                    >
                      {suggestion.label}
                    </button>
                  ))}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
}