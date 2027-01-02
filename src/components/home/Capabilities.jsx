// The skill list as an indexed column, not a field of pills: scannable, comparable, quiet.
export default function Capabilities({ list = "" }) {
  const items = String(list)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!items.length) return null;

  return (
    <ul className="grid grid-cols-1 border-t border-border sm:grid-cols-2 sm:gap-x-10">
      {items.map((item, index) => (
        <li key={item} className="flex items-baseline gap-4 border-b border-border py-3">
          <span className="font-mono text-[10px] tabular-nums text-muted-foreground/60">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="text-[14px] text-foreground/85">{item}</span>
        </li>
      ))}
    </ul>
  );
}