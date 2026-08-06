import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Search,
  Loader2,
  ArrowRight,
  AlertTriangle,
  IndianRupee,
  Package,
  Target,
  TrendingUp,
  CalendarDays,
  MapPin,
  FileDown,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ForecastChart } from "@/components/dashboard/ForecastChart";
import { FloatingAdvisor } from "@/components/dashboard/FloatingAdvisor";
import { LandPlanner } from "@/components/dashboard/LandPlanner";
import { listGrains, predictGrain } from "@/lib/grains.functions";
import {
  CATEGORY_TRENDS,
  COMMON_TRENDS,
  formatINR,
  type GrainForecast,
  type LandPlan,
} from "@/lib/forecast";
import { actionList, priceSignalText } from "@/lib/narrative";
import { useI18n, type Translate } from "@/lib/i18n";
import { getSector, type SectorSlug } from "@/lib/sectors";

const RISK_STYLES: Record<GrainForecast["risk"], string> = {
  shortage: "bg-destructive/12 text-destructive",
  overstock: "bg-warning/25 text-warning-foreground",
  balanced: "bg-success/12 text-success",
};

export function SectorExplorer({ sector }: { sector: SectorSlug }) {
  const { t } = useI18n();
  const meta = getSector(sector);
  const [query, setQuery] = useState("");
  const [landPlan, setLandPlan] = useState<LandPlan | null>(null);

  const runPredict = useServerFn(predictGrain);
  const runList = useServerFn(listGrains);

  const catalogue = useQuery({
    queryKey: ["grains", sector],
    queryFn: () => runList({ data: { sector } }),
    staleTime: 10 * 60 * 1000,
  });

  const prediction = useMutation({
    mutationFn: (q: string) => runPredict({ data: { query: q, sector } }),
  });

  const submit = (value: string) => {
    const q = value.trim();
    if (!q) return;
    setQuery(q);
    setLandPlan(null);
    prediction.mutate(q);
  };

  const result = prediction.data?.match ?? null;

  const advisorSummary = useMemo(() => {
    if (!result) return null;
    return (
      buildSummary(result) +
      (landPlan
        ? ` Land: ${landPlan.acres.toFixed(2)} acres, expected output ${landPlan.expectedYield.toFixed(1)} ${result.grain.unit}, ` +
          `input cost ₹${Math.round(landPlan.inputCost)}, net profit ₹${Math.round(landPlan.netProfit)}, ` +
          `covers ${Math.round(landPlan.demandCoveragePct)}% of forecast demand.`
        : "")
    );
  }, [result, landPlan]);

  return (
    <main className="pb-0">
      <section className="hero-aurora relative px-4 pb-28 pt-10 sm:px-6 sm:pb-32 sm:pt-14">
        <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
          <div className="glass-panel mx-auto inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-primary-foreground">
            <meta.icon className="size-3.5" />
            {t(`sector.${sector}.tagline`)}
          </div>
          <h1 className="shine-text mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
            {t(`sector.${sector}.name`)}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
            {t(`sector.${sector}.about`)}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(query);
            }}
            className="glass-panel mx-auto mt-7 flex max-w-xl items-center gap-2 p-2"
          >
            <Search className="ml-2 size-5 shrink-0 text-primary-foreground/70" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder", { example: meta.example })}
              aria-label={t("search.aria")}
              className="border-0 bg-transparent text-primary-foreground shadow-none placeholder:text-primary-foreground/55 focus-visible:ring-0"
            />
            <Button
              type="submit"
              disabled={prediction.isPending}
              className="shrink-0 gradient-harvest text-accent-foreground"
            >
              {prediction.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  {t("search.button")} <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {(catalogue.data ?? []).slice(0, 8).map((g) => (
              <button
                key={g.slug}
                onClick={() => submit(g.name)}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-primary-foreground backdrop-blur transition-colors hover:bg-white/20 active:scale-95"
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
            {t("search.running", { q: query })}
          </div>
        ) : null}

        {!prediction.isPending && prediction.data && !result ? (
          <div className="surface-card rise-in p-8 text-center">
            <AlertTriangle className="mx-auto size-6 text-warning" />
            <h2 className="mt-3 text-lg font-semibold">{t("search.noMatch", { q: query })}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{t("search.tryThese")}</p>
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

        {!prediction.isPending && !prediction.data ? (
          <SectorIntro sector={sector} items={(catalogue.data ?? []).map((g) => g.name)} />
        ) : null}

        {result && !prediction.isPending ? (
          <Result forecast={result} onPlanChange={setLandPlan} showLand={sector === "farming"} />
        ) : null}
      </div>

      <FloatingAdvisor summary={advisorSummary} />
    </main>
  );
}

function SectorIntro({ sector, items }: { sector: SectorSlug; items: string[] }) {
  const { t } = useI18n();
  const meta = getSector(sector);

  return (
    <div className="surface-card rise-in p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.glow} text-white shadow-lg`}
        >
          <meta.icon className="size-5" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">{t("sector.learnMore")}</h2>
          <p className="text-sm text-muted-foreground">{t(`sector.${sector}.tagline`)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {t(`sector.${sector}.about`)}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {items.map((name) => (
          <span
            key={name}
            className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-medium"
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

export function buildSummary(forecast: GrainForecast) {
  const g = forecast.grain;
  return (
    `${g.name} (${g.local_name}, ${g.category}, sector ${g.sector}): next-week demand ${forecast.nextWeek} ${g.unit}, ` +
    `6-week demand ${forecast.horizonTotal}, current stock ${g.stock}, weekly capacity ${g.capacity_per_week}, ` +
    `trend ${forecast.growthPct.toFixed(1)}%, confidence ${forecast.confidencePct}%, status ${forecast.risk}, ` +
    `market price ₹${g.price_per_unit}/${g.unit}, MSP ₹${g.msp ?? "n/a"}, peak month ${forecast.peakMonth}, region ${g.region}.`
  );
}

function Result({
  forecast,
  onPlanChange,
  showLand,
}: {
  forecast: GrainForecast;
  onPlanChange: (plan: LandPlan | null) => void;
  showLand: boolean;
}) {
  const { t } = useI18n();
  const g = forecast.grain;
  const trends = [...(CATEGORY_TRENDS[g.category] ?? []), ...COMMON_TRENDS];
  const actions = actionList(forecast, t as Translate);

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
              <Sparkles className="size-3.5" /> {g.category}
            </div>
            <h2 className="mt-1 font-display text-3xl font-semibold text-primary-foreground">
              {g.name} <span className="text-primary-foreground/60">· {g.local_name}</span>
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-primary-foreground/80">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> {g.region}
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5" />{" "}
                {t("res.peak", { month: t(`month.${forecast.peakMonthIndex}`) })}
              </span>
            </div>
          </div>
          <Button variant="secondary" onClick={downloadReport}>
            <FileDown className="size-4" /> {t("res.report")}
          </Button>
        </div>

        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          <Metric
            label={t("res.nextWeek")}
            value={`${forecast.nextWeek} ${g.unit}`}
            delta={forecast.growthPct}
            icon={<TrendingUp className="size-4" />}
          />
          <Metric
            label={t("res.revenue")}
            value={formatINR(forecast.revenueForecast)}
            sub={`₹${g.price_per_unit}/${g.unit}`}
            icon={<IndianRupee className="size-4" />}
          />
          <Metric
            label={t("res.produce")}
            value={`${Math.round(forecast.recommendedProduction)} ${g.unit}`}
            sub={t("res.stock", { n: g.stock })}
            icon={<Package className="size-4" />}
          />
          <Metric
            label={t("res.confidence")}
            value={`${forecast.confidencePct}%`}
            sub={t("res.cover", { n: forecast.weeksOfCover.toFixed(1) })}
            icon={<Target className="size-4" />}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="surface-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">{t("res.chartTitle", { name: g.name })}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t("res.chartSub")}</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${RISK_STYLES[forecast.risk]}`}
            >
              {t(`risk.${forecast.risk}`)}
            </span>
          </div>
          <div className="mt-4">
            <ForecastChart forecast={forecast} />
          </div>
          <div className="mt-4 rounded-xl bg-secondary/50 px-4 py-3 text-sm">
            <span className="font-medium">{t("res.priceSignal")}</span>{" "}
            {priceSignalText(forecast, t as Translate)}
          </div>
        </div>

        <div className="surface-card p-5">
          <h3 className="text-lg font-semibold">{t("res.actionPlan")}</h3>
          <ul className="mt-3 space-y-2.5">
            {actions.map((a, i) => (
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

      {showLand ? <LandPlanner forecast={forecast} onPlanChange={onPlanChange} /> : null}

      <div className="surface-card p-5">
        <h3 className="text-lg font-semibold">{t("res.trends", { category: g.category })}</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {trends.map((tr) => {
            const up = tr.impact.startsWith("+");
            return (
              <div
                key={tr.signal}
                className="lift-card flex items-start gap-3 rounded-xl border border-border p-3"
              >
                <span
                  className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                    up ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive"
                  }`}
                >
                  {tr.impact}
                </span>
                <div>
                  <p className="text-sm font-medium">{tr.signal}</p>
                  <p className="text-sm text-muted-foreground">{tr.detail}</p>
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
          <span className={up ? "font-medium text-success" : "font-medium text-destructive"}>
            {up ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
          </span>
        ) : null}
        {sub ? <span className="text-muted-foreground">{sub}</span> : null}
      </div>
    </div>
  );
}
