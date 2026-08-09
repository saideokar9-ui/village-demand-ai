import { formatINR, type GrainForecast, type LandPlan } from "./forecast";
import type { Translate } from "./i18n";

export function actionList(
  forecast: GrainForecast,
  t: Translate,
  tc: (s: string) => string = (v) => v,
): string[] {
  const g = { ...forecast.grain, unit: tc(forecast.grain.unit) };
  const out: string[] = [];

  if (forecast.risk === "shortage") {
    out.push(
      t("act.shortage", {
        w: forecast.weeksOfCover.toFixed(1),
        n: Math.round(forecast.recommendedProduction),
        unit: g.unit,
      }),
    );
  } else if (forecast.risk === "overstock") {
    out.push(t("act.overstock", { w: forecast.weeksOfCover.toFixed(1) }));
  } else {
    out.push(t("act.balanced", { w: forecast.weeksOfCover.toFixed(1) }));
  }

  out.push(
    t("act.plan", { n: forecast.nextWeek, unit: g.unit, total: forecast.horizonTotal }),
    t("act.peak", { month: t(`month.${forecast.peakMonthIndex}`) }),
  );

  if (g.msp) {
    out.push(
      g.price_per_unit >= g.msp
        ? t("act.mspAbove", { price: g.price_per_unit, msp: g.msp })
        : t("act.mspBelow", { price: g.price_per_unit, msp: g.msp }),
    );
  }

  return out;
}

export function priceSignalText(forecast: GrainForecast, t: Translate) {
  return t(`signal.${forecast.priceSignalKey}`);
}

export function harvestLabel(plan: LandPlan, t: Translate) {
  return `${t(`month.${plan.harvestMonthIndex}`)} ${plan.harvestYear}`;
}

export function planSteps(
  plan: LandPlan,
  forecast: GrainForecast,
  t: Translate,
  tc: (s: string) => string = (v) => v,
): string[] {
  const g = { ...forecast.grain, unit: tc(forecast.grain.unit) };
  const month = harvestLabel(plan, t);
  const steps: string[] = [
    t("land.step.sow", {
      acres: plan.acres.toFixed(2),
      window: tc(plan.spec.sowingWindow),
      seed: Math.round(plan.seedKg),
    }),
    t("land.step.budget", { cost: formatINR(plan.inputCost), water: tc(plan.spec.waterNeed) }),
    t("land.step.expect", {
      y: plan.expectedYield.toFixed(1),
      unit: g.unit,
      m: month,
      low: plan.lowYield.toFixed(1),
      high: plan.highYield.toFixed(1),
    }),
  ];

  const p = Math.round(plan.demandCoveragePct);
  if (plan.demandCoveragePct > 130) {
    steps.push(t("land.step.coverHigh", { p, a: plan.suggestedAcres.toFixed(2) }));
  } else if (plan.demandCoveragePct < 70) {
    steps.push(t("land.step.coverLow", { p, a: plan.suggestedAcres.toFixed(2) }));
  } else {
    steps.push(t("land.step.coverOk", { p }));
  }

  steps.push(
    plan.netProfit > 0
      ? t("land.step.profit", {
          price: g.price_per_unit,
          unit: g.unit,
          net: formatINR(plan.netProfit),
          per: formatINR(plan.profitPerAcre),
          be: Math.round(plan.breakEvenPrice),
        })
      : t("land.step.loss", {
          price: g.price_per_unit,
          unit: g.unit,
          be: Math.round(plan.breakEvenPrice),
        }),
  );

  if (g.msp && g.price_per_unit < g.msp) {
    steps.push(t("land.step.msp", { msp: g.msp, price: g.price_per_unit }));
  }

  return steps;
}
