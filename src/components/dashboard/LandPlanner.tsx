import { useEffect, useMemo, useState } from "react";
import { Sprout, Coins, Scale, Wallet, CalendarClock, Droplets } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  computeLandPlan,
  formatINR,
  LAND_UNITS,
  type GrainForecast,
  type LandPlan,
  type LandUnit,
} from "@/lib/forecast";
import { useI18n, type Translate } from "@/lib/i18n";
import { harvestLabel, planSteps } from "@/lib/narrative";

export function LandPlanner({
  forecast,
  onPlanChange,
}: {
  forecast: GrainForecast;
  onPlanChange?: (plan: LandPlan | null) => void;
}) {
  const { t, tc, n } = useI18n();
  const [size, setSize] = useState("2");
  const [unit, setUnit] = useState<LandUnit>("acre");

  const acres = useMemo(() => {
    const n = Number(size);
    if (!Number.isFinite(n) || n <= 0) return 0;
    const factor = LAND_UNITS.find((u) => u.value === unit)?.acres ?? 1;
    return Math.min(n * factor, 5000);
  }, [size, unit]);

  const plan = useMemo(
    () => (acres > 0 ? computeLandPlan(forecast, acres) : null),
    [acres, forecast],
  );

  useEffect(() => {
    onPlanChange?.(plan);
  }, [plan, onPlanChange]);

  const g = forecast.grain;

  return (
    <div className="surface-card overflow-hidden">
      <div className="gradient-field flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <div className="flex items-center gap-2 text-primary-foreground">
            <Sprout className="size-4" />
            <h3 className="text-lg font-semibold text-primary-foreground">{t("land.title")}</h3>
          </div>
          <p className="mt-1 text-sm text-primary-foreground/80">
            {t("land.sub", { name: tc(g.name) })}
          </p>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={size}
            onChange={(e) => setSize(e.target.value)}
            inputMode="decimal"
            aria-label={t("land.size")}
            placeholder="e.g. 2.5"
            className="w-32"
          />
          <div className="flex flex-wrap gap-1.5">
            {LAND_UNITS.map((u) => (
              <button
                key={u.value}
                onClick={() => setUnit(u.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  unit === u.value
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border bg-secondary hover:bg-accent/10"
                }`}
              >
                {t(`land.unit.${u.value}`)}
              </button>
            ))}
          </div>
          {acres > 0 ? (
            <span className="text-xs text-muted-foreground">
              = {n(acres.toFixed(2))} {tc("acres")}
            </span>
          ) : null}
        </div>

        {!plan ? (
          <p className="rounded-lg bg-secondary/50 px-3 py-2 text-sm text-muted-foreground">
            {t("land.enter")}
          </p>
        ) : (
          <>
            <div className="grid gap-px overflow-hidden rounded-xl bg-border sm:grid-cols-2 lg:grid-cols-4">
              <Cell
                icon={<Scale className="size-4" />}
                label={t("land.harvest")}
                value={`${n(plan.expectedYield.toFixed(1))} ${tc(g.unit)}`}
                sub={`${n(plan.lowYield.toFixed(1))}–${n(plan.highYield.toFixed(1))} ${tc("range")}`}
              />
              <Cell
                icon={<Wallet className="size-4" />}
                label={t("land.cost")}
                value={n(formatINR(plan.inputCost))}
                sub={`${t("land.seed")}: ${n(Math.round(plan.seedKg))} ${tc("kg")}`}
              />
              <Cell
                icon={<Coins className="size-4" />}
                label={t("land.profit")}
                value={n(formatINR(plan.netProfit))}
                sub={t("land.perAcre", { v: formatINR(plan.profitPerAcre) })}
                positive={plan.netProfit >= 0}
              />
              <Cell
                icon={<CalendarClock className="size-4" />}
                label={t("land.harvestBy", { m: "" })}
                value={harvestLabel(plan, t as Translate)}
                sub={`${n(plan.spec.daysToHarvest)} ${tc("days crop")}`}
              />
            </div>

            <div className="rounded-xl bg-secondary/50 px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{t("land.coverage", { n: Math.round(plan.demandCoveragePct) })}</span>
                <span className="font-semibold">{n(Math.round(plan.demandCoveragePct))}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full gradient-harvest"
                  style={{ width: `${Math.min(100, plan.demandCoveragePct)}%` }}
                />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Droplets className="size-3.5" /> {tc(plan.spec.waterNeed)} · {tc("sowing window")}{" "}
                {tc(plan.spec.sowingWindow)}
              </p>
            </div>

            <ul className="space-y-2.5">
              {planSteps(plan, forecast, t as Translate, tc).map((s, i) => (
                <li key={i} className="flex gap-2.5 rounded-xl bg-secondary/40 px-3 py-2.5 text-sm">
                  <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full gradient-harvest text-[11px] font-semibold text-accent-foreground">
                    {n(i + 1)}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

function Cell({
  icon,
  label,
  value,
  sub,
  positive,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
}) {
  return (
    <div className="bg-card p-4">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
        <span className="text-accent">{icon}</span>
      </div>
      <p
        className={`mt-2 font-display text-xl font-semibold ${
          positive === false ? "text-destructive" : ""
        }`}
      >
        {value}
      </p>
      {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
    </div>
  );
}
