import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { marketTrends } from "@/lib/demand-data";

export function MarketTrends() {
  return (
    <div className="surface-card p-5">
      <h2 className="text-lg font-semibold">Market trend signals</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Local demand drivers factored into this week's forecast.
      </p>
      <ul className="mt-4 space-y-3">
        {marketTrends.map((t) => (
          <li key={t.signal} className="rounded-lg border border-border bg-secondary/40 p-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-medium">{t.signal}</p>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  t.direction === "up" ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
                }`}
              >
                {t.direction === "up" ? (
                  <ArrowUpRight className="size-3" />
                ) : (
                  <ArrowDownRight className="size-3" />
                )}
                {t.impact}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{t.detail}</p>
            <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">
              {t.categories.join(" · ")}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
