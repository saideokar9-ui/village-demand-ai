import { TrendingUp, TrendingDown } from "lucide-react";
import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  sub,
  delta,
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  delta?: number;
  icon?: ReactNode;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="surface-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
        {icon ? <span className="text-accent">{icon}</span> : null}
      </div>
      <p className="mt-3 font-display text-2xl font-semibold sm:text-3xl">{value}</p>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {delta !== undefined ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
              up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
            }`}
          >
            {up ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
            {up ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        ) : null}
        {sub ? <span className="text-muted-foreground">{sub}</span> : null}
      </div>
    </div>
  );
}
