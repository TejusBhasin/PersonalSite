import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function LegalLinks({ className = "" }) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <Link
        to="/terms"
        className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
      >
        Terms
      </Link>
      <Link
        to="/privacy"
        className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
      >
        Privacy
      </Link>
    </div>
  );
}