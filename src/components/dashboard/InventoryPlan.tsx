import { AlertTriangle, PackageCheck, Boxes } from "lucide-react";
import type { ProductForecast } from "@/lib/demand-data";

const riskMeta = {
  shortage: {
    label: "Stock-out risk",
    className: "bg-destructive/12 text-destructive",
    icon: AlertTriangle,
  },
  overstock: {
    label: "Overstocked",
    className: "bg-warning/20 text-warning-foreground",
    icon: Boxes,
  },
  balanced: {
    label: "Balanced",
    className: "bg-success/12 text-success",
    icon: PackageCheck,
  },
} as const;

export function InventoryPlan({ forecasts }: { forecasts: ProductForecast[] }) {
  const sorted = [...forecasts].sort((a, b) => a.weeksOfCover - b.weeksOfCover);

  return (
    <div className="surface-card overflow-hidden">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-lg font-semibold">Inventory & production plan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Recommended output for the next 6 weeks, based on forecast demand and current stock.
        </p>
      </div>
      <div className="divide-y divide-border">
        {sorted.map((f) => {
          const meta = riskMeta[f.risk];
          const Icon = meta.icon;
          const coverPct = Math.min(100, (f.weeksOfCover / 8) * 100);
          return (
            <div key={f.product.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[1.4fr_1fr_1fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{f.product.name}</p>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${meta.className}`}
                  >
                    <Icon className="size-3" />
                    {meta.label}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {f.product.stock} {f.product.unit} in stock · {f.weeksOfCover.toFixed(1)} weeks of cover
                </p>
                <div className="mt-2 h-1.5 w-full max-w-56 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${
                      f.risk === "shortage"
                        ? "bg-destructive"
                        : f.risk === "overstock"
                          ? "bg-warning"
                          : "bg-success"
                    }`}
                    style={{ width: `${Math.max(4, coverPct)}%` }}
                  />
                </div>
              </div>
              <div className="sm:text-right">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">6-week demand</p>
                <p className="font-display text-lg font-semibold">
                  {f.horizonTotal} <span className="text-xs font-normal text-muted-foreground">{f.product.unit}</span>
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Produce now</p>
                <p className="font-display text-lg font-semibold text-primary">
                  {f.recommendedProduction}{" "}
                  <span className="text-xs font-normal text-muted-foreground">{f.product.unit}</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
