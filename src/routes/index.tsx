import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Search,
  Sparkles,
  Loader2,
  Wheat,
  IndianRupee,
  Package,
  Target,
  AlertTriangle,
  CalendarDays,
  MapPin,
  TrendingUp,
  FileDown,
  ArrowRight,
} from "lucide-react";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { FloatingAdvisor } from "@/components/dashboard/FloatingAdvisor";
import { LandPlanner } from "@/components/dashboard/LandPlanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listGrains, predictGrain } from "@/lib/grains.functions";
import {
  CATEGORY_TRENDS,
  COMMON_TRENDS,
  formatINR,
  type GrainForecast,
  type LandPlan,
} from "@/lib/forecast";
import logoAsset from "@/assets/aplus-tech-logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GramForecast — AI Grain Demand Prediction for Village Enterprises" },
      {
        name: "description",
        content:
          "Type any grain — wheat, bajra, chana, soybean — and get an AI demand forecast, production plan, price signal and inventory advice for your village enterprise.",
      },
      {
        property: "og:title",
        content: "GramForecast — AI Grain Demand Prediction for Village Enterprises",
      },
      {
        property: "og:description",
        content:
          "Search a grain by name and get week-by-week AI demand forecasts, stock risk and production planning for rural businesses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const RISK_STYLES: Record<GrainForecast["risk"], { label: string; className: string }> = {
  shortage: { label: "Stock shortage risk", className: "bg-destructive/12 text-destructive" },
  overstock: { label: "Overstock risk", className: "bg-warning/20 text-warning-foreground" },
  balanced: { label: "Balanced stock", className: "bg-success/12 text-success" },
};

function Home() {
  const [query, setQuery] = useState("");
  const runPredict = useServerFn(predictGrain);
  const runList = useServerFn(listGrains);

  const catalogue = useQuery({ queryKey: ["grains"], queryFn: () => runList({}) });

  const prediction = useMutation({
    mutationFn: (q: string) => runPredict({ data: { query: q } }),
  });

  const submit = (value: string) => {
    const q = value.trim();
    if (!q) return;
    setQuery(q);
    prediction.mutate(q);
  };

  const result = prediction.data?.match ?? null;
  const [landPlan, setLandPlan] = useState<LandPlan | null>(null);

  const advisorSummary = result
    ? buildSummary(result) +
      (landPlan
        ? ` Farmer's land: ${landPlan.acres.toFixed(2)} acres, expected harvest ${landPlan.expectedYield.toFixed(1)} ${result.grain.unit}, ` +
          `input cost ₹${Math.round(landPlan.inputCost)}, net profit ₹${Math.round(landPlan.netProfit)}, ` +
          `covers ${Math.round(landPlan.demandCoveragePct)}% of forecast demand, harvest around ${landPlan.harvestDate}.`
        : "")
    : null;

  return (
    <main className="pb-0">
      <section className="hero-aurora relative px-4 pb-28 pt-12 sm:px-6 sm:pb-32 sm:pt-16">
        <div className="relative z-20 mx-auto mb-6 flex w-full max-w-5xl justify-end pr-1 sm:mb-8 sm:pr-2">
          <img
            src={logoAsset.url}
            alt="A+ Tech Sai — Kopargaon Enterprise Solutions logo"
            className="size-14 shrink-0 rounded-full border border-white/40 object-cover shadow-lg backdrop-blur sm:size-20"
          />
        </div>
        <div className="relative z-10 mx-auto w-full max-w-3xl text-center">



          <div className="glass-panel mx-auto inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-primary-foreground">
            <Sparkles className="size-3.5" />
            AI demand intelligence for village enterprises
          </div>
          <h1 className="shine-text mt-5 font-display text-4xl font-semibold leading-tight sm:text-6xl">
            Know how much grain
            <br className="hidden sm:block" /> the market will buy
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
            Type any grain name — wheat, bajra, chana, soybean — and get a week-by-week demand
            forecast, production plan and price signal built for rural producers.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(query);
            }}
            className="glass-panel mx-auto mt-8 flex max-w-xl items-center gap-2 p-2"
          >
            <Search className="ml-2 size-5 shrink-0 text-primary-foreground/70" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter a grain name, e.g. Wheat or Moong"
              aria-label="Grain name"
              className="border-0 bg-transparent text-primary-foreground shadow-none placeholder:text-primary-foreground/55 focus-visible:ring-0"
            />
            <Button type="submit" disabled={prediction.isPending} className="shrink-0 gradient-harvest text-accent-foreground">
              {prediction.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Predict <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {(catalogue.data ?? []).slice(0, 8).map((g) => (
              <button
                key={g.slug}
                onClick={() => submit(g.name)}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-primary-foreground backdrop-blur transition-colors hover:bg-white/20"
              >
                {g.name}
                <span className="ml-1.5 text-primary-foreground/60">{g.local_name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-20 w-full max-w-6xl px-4 sm:px-6">
        {prediction.isError ? (
          <div className="surface-card rise-in p-6 text-center text-sm text-destructive">
            {(prediction.error as Error).message}
          </div>
        ) : null}

        {prediction.isPending ? (
          <div className="surface-card flex items-center justify-center gap-3 p-12 text-sm text-muted-foreground">
            <Loader2 className="size-5 animate-spin text-accent" />
            Running the demand model for “{query}”…
          </div>
        ) : null}

        {!prediction.isPending && prediction.data && !result ? (
          <div className="surface-card rise-in p-8 text-center">
            <AlertTriangle className="mx-auto size-6 text-warning" />
            <h2 className="mt-3 text-lg font-semibold">No match for “{query}”</h2>
            <p className="mt-1 text-sm text-muted-foreground">Try one of these grains instead:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {prediction.data.suggestions.map((s) => (
                <button
                  key={s.slug}
                  onClick={() => submit(s.name)}
                  className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium hover:bg-accent/15"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {!prediction.isPending && !prediction.data ? <EmptyState /> : null}

        {result && !prediction.isPending ? (
          <Result forecast={result} onPlanChange={setLandPlan} />
        ) : null}
      </div>

      <SiteFooter />
      <FloatingAdvisor summary={advisorSummary} />
    </main>
  );
}


function SiteFooter() {
  return (
    <footer className="hero-aurora relative mt-20 overflow-hidden px-4 py-16 text-center sm:px-6">
      <div className="relative z-10 mx-auto max-w-2xl">
        <img
          src={logoAsset.url}
          alt="A+ Tech Sai logo"
          className="mx-auto size-20 rounded-full border border-white/40 object-cover shadow-xl"
        />
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.35em] text-primary-foreground/70">
          Rural Growth Accelerator
        </p>
        <div className="glass-panel mx-auto mt-6 inline-flex flex-col items-center gap-1 px-8 py-5">
          <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-primary-foreground/70">
            Created by
          </span>
          <span className="shine-text font-display text-3xl font-semibold sm:text-4xl">
            Sai Deokar
          </span>
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-primary-foreground/75">
            <Sparkles className="size-3.5" /> Kopargaon Enterprise Solutions
          </span>
        </div>
        <p className="mt-6 text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} GramForecast · AI demand intelligence for village enterprises
        </p>
      </div>
    </footer>
  );
}


function EmptyState() {
  return (
    <div className="surface-card rise-in grid gap-4 p-8 sm:grid-cols-3">
      {[
        {
          icon: <Wheat className="size-5" />,
          title: "Grain-wise forecasts",
          body: "Every grain has its own history, seasonality and mandi price — the model runs separately for each one.",
        },
        {
          icon: <Package className="size-5" />,
          title: "Production & stock plan",
          body: "See exactly how many quintals to procure or process, and when you risk running out.",
        },
        {
          icon: <TrendingUp className="size-5" />,
          title: "Market timing",
          body: "Peak-demand month, price signal against MSP and live category trends for better selling decisions.",
        },
      ].map((c) => (
        <div key={c.title} className="lift-card rounded-xl border border-border bg-secondary/40 p-5">
          <span className="inline-flex size-10 items-center justify-center rounded-xl gradient-harvest text-accent-foreground">
            {c.icon}
          </span>
          <h3 className="mt-3 text-base font-semibold">{c.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{c.body}</p>
        </div>
      ))}
    </div>
  );
}

export function buildSummary(forecast: GrainForecast) {
  const g = forecast.grain;
  return (
    `${g.name} (${g.local_name}, ${g.category}): next-week demand ${forecast.nextWeek} ${g.unit}, ` +
    `6-week demand ${forecast.horizonTotal}, current stock ${g.stock}, weekly capacity ${g.capacity_per_week}, ` +
    `trend ${forecast.growthPct.toFixed(1)}%, confidence ${forecast.confidencePct}%, status ${forecast.risk}, ` +
    `mandi price ₹${g.price_per_unit}/quintal, MSP ₹${g.msp ?? "n/a"}, peak month ${forecast.peakMonth}, region ${g.region}.`
  );
}

function Result({
  forecast,
  onPlanChange,
}: {
  forecast: GrainForecast;
  onPlanChange: (plan: LandPlan | null) => void;
}) {
  const g = forecast.grain;
  const risk = RISK_STYLES[forecast.risk];
  const trends = [...(CATEGORY_TRENDS[g.category] ?? []), ...COMMON_TRENDS];


  const downloadReport = () => {
    const rows = [
      ["Week", "Actual demand", "Forecast", "Low", "High"],
      ...forecast.points.map((p) => [p.label, p.actual ?? "", p.predicted, p.low, p.high]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${g.slug}-demand-forecast.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rise-in space-y-6">
      <div className="surface-card ring-glow overflow-hidden">
        <div className="gradient-field flex flex-wrap items-start justify-between gap-4 p-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-primary-foreground/70">
              <Wheat className="size-3.5" /> {g.category}
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-primary-foreground">
              {g.name} <span className="text-primary-foreground/60">· {g.local_name}</span>
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-primary-foreground/80">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {g.region}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5" /> Peak demand in {forecast.peakMonth}
              </span>
            </div>
          </div>
          <Button variant="secondary" onClick={downloadReport}>
            <FileDown className="size-4" /> Forecast report
          </Button>
        </div>

        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <Metric
            label="Next week demand"
            value={`${forecast.nextWeek} ${g.unit}`}
            delta={forecast.growthPct}
            icon={<TrendingUp className="size-4" />}
          />
          <Metric
            label="6-week revenue"
            value={formatINR(forecast.revenueForecast)}
            sub={`₹${g.price_per_unit}/${g.unit}`}
            icon={<IndianRupee className="size-4" />}
          />
          <Metric
            label="Produce / procure"
            value={`${Math.round(forecast.recommendedProduction)} ${g.unit}`}
            sub={`stock ${g.stock}`}
            icon={<Package className="size-4" />}
          />
          <Metric
            label="Model confidence"
            value={`${forecast.confidencePct}%`}
            sub={`${forecast.weeksOfCover.toFixed(1)} weeks of cover`}
            icon={<Target className="size-4" />}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="surface-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Demand forecast — {g.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                12 weeks of recorded demand with a 6-week AI projection and confidence range.
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${risk.className}`}>
              {risk.label}
            </span>
          </div>
          <div className="mt-4">
            <ForecastChart forecast={forecast} />
          </div>
          <div className="mt-4 rounded-xl bg-secondary/50 px-4 py-3 text-sm">
            <span className="font-medium">Price signal:</span> {forecast.priceSignal}
          </div>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-lg font-semibold">Your action plan</h3>
          <ul className="mt-3 space-y-2.5">
            {forecast.actions.map((a, i) => (
              <li key={i} className="flex gap-2.5 rounded-xl bg-secondary/40 px-3 py-2.5 text-sm">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full gradient-harvest text-[11px] font-semibold text-accent-foreground">
                  {i + 1}
                </span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <LandPlanner forecast={forecast} onPlanChange={onPlanChange} />

      <div className="surface-card p-5">
        <h3 className="text-lg font-semibold">Market trends for {g.category}s</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {trends.map((t) => {
            const up = t.impact.startsWith("+");
            return (
              <div
                key={t.signal}
                className="lift-card flex items-start gap-3 rounded-xl border border-border p-3"
              >
                <span
                  className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                    up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
                  }`}
                >
                  {t.impact}
                </span>
                <div>
                  <p className="text-sm font-medium">{t.signal}</p>
                  <p className="text-sm text-muted-foreground">{t.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

function Metric({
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
  icon: React.ReactNode;
}) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="bg-card p-5">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
        <span className="text-accent">{icon}</span>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold">{value}</p>
      <div className="mt-1 flex items-center gap-2 text-xs">
        {delta !== undefined ? (
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
            }`}
          >
            {up ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        ) : null}
        {sub ? <span className="text-muted-foreground">{sub}</span> : null}
      </div>
    </div>
  );
}
