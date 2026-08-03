import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Leaf, LineChart, Package, IndianRupee, Target, FileDown } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { InventoryPlan } from "@/components/dashboard/InventoryPlan";
import { MarketTrends } from "@/components/dashboard/MarketTrends";
import { AiAdvisor } from "@/components/dashboard/AiAdvisor";
import { Button } from "@/components/ui/button";
import { forecasts, formatINR } from "@/lib/demand-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GramForecast — AI Demand Prediction for Village Enterprises" },
      {
        name: "description",
        content:
          "Forecast demand, plan production and cut inventory losses for rural micro-enterprises with AI-powered predictions and market trend signals.",
      },
      { property: "og:title", content: "GramForecast — AI Demand Prediction for Village Enterprises" },
      {
        property: "og:description",
        content:
          "AI demand forecasting, sales analytics, inventory planning and market trends for village businesses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [selectedId, setSelectedId] = useState(forecasts[0]!.product.id);
  const selected = forecasts.find((f) => f.product.id === selectedId) ?? forecasts[0]!;

  const totalRevenue = forecasts.reduce((a, f) => a + f.revenueForecast, 0);
  const avgGrowth = forecasts.reduce((a, f) => a + f.growthPct, 0) / forecasts.length;
  const avgConfidence = Math.round(
    forecasts.reduce((a, f) => a + f.confidencePct, 0) / forecasts.length,
  );
  const atRisk = forecasts.filter((f) => f.risk !== "balanced").length;
  const unitsToProduce = forecasts.reduce((a, f) => a + f.recommendedProduction, 0);

  const summary = forecasts
    .map(
      (f) =>
        `${f.product.name} (${f.product.category}): next-week demand ${f.nextWeek} ${f.product.unit}, 6-week demand ${f.horizonTotal}, stock ${f.product.stock}, weekly capacity ${f.product.productionCapacityPerWeek}, trend ${f.growthPct.toFixed(1)}%, status ${f.risk}.`,
    )
    .join("\n");

  const downloadReport = () => {
    const rows = [
      ["Product", "Category", "Next week", "6-week demand", "Stock", "Produce now", "Trend %", "Confidence %", "Forecast revenue"],
      ...forecasts.map((f) => [
        f.product.name,
        f.product.category,
        f.nextWeek,
        f.horizonTotal,
        f.product.stock,
        f.recommendedProduction,
        f.growthPct.toFixed(1),
        f.confidencePct,
        f.revenueForecast,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "demand-forecast-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Leaf className="size-3.5" />
            Village Enterprise Intelligence
          </div>
          <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">GramForecast</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            AI demand prediction, inventory planning and market signals for rural producers — so you
            make exactly what the market will buy.
          </p>
        </div>
        <Button variant="outline" onClick={downloadReport}>
          <FileDown className="size-4" /> Forecast report
        </Button>
      </header>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Forecast revenue (6 wks)"
          value={formatINR(totalRevenue)}
          delta={avgGrowth}
          sub="vs last 4 weeks"
          icon={<IndianRupee className="size-4" />}
        />
        <StatCard
          label="Units to produce"
          value={unitsToProduce.toLocaleString("en-IN")}
          sub="across 6 products"
          icon={<Package className="size-4" />}
        />
        <StatCard
          label="Forecast accuracy"
          value={`${avgConfidence}%`}
          sub="model confidence"
          icon={<Target className="size-4" />}
        />
        <StatCard
          label="Products needing action"
          value={`${atRisk}`}
          sub="shortage or overstock"
          icon={<LineChart className="size-4" />}
        />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="surface-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Demand forecast</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                12 weeks of sales history with a 6-week AI projection and confidence range.
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Next week</p>
              <p className="font-display text-xl font-semibold">
                {selected.nextWeek}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  {selected.product.unit}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {forecasts.map((f) => (
              <button
                key={f.product.id}
                onClick={() => setSelectedId(f.product.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  f.product.id === selectedId
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-secondary"
                }`}
              >
                {f.product.name}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <ForecastChart forecast={selected} />
          </div>

          <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Trend</p>
              <p className="font-medium">
                {selected.growthPct >= 0 ? "+" : ""}
                {selected.growthPct.toFixed(1)}% vs recent average
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Confidence</p>
              <p className="font-medium">{selected.confidencePct}%</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                Forecast revenue
              </p>
              <p className="font-medium">{formatINR(selected.revenueForecast)}</p>
            </div>
          </div>
        </div>

        <AiAdvisor summary={summary} />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <InventoryPlan forecasts={forecasts} />
        <MarketTrends />
      </section>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        Forecasts combine trend, seasonality and local market signals. Review weekly for best results.
      </footer>
    </main>
  );
}
