export type Grain = {
  id: string;
  slug: string;
  name: string;
  local_name: string;
  category: string;
  unit: string;
  price_per_unit: number;
  msp: number | null;
  stock: number;
  capacity_per_week: number;
  region: string;
  sector: string;
  history: number[];
  seasonality: number[];
};

export type ForecastPoint = {
  label: string;
  actual?: number;
  predicted: number;
  low: number;
  high: number;
};

export type GrainForecast = {
  grain: Grain;
  points: ForecastPoint[];
  nextWeek: number;
  horizonTotal: number;
  growthPct: number;
  confidencePct: number;
  recommendedProduction: number;
  weeksOfCover: number;
  risk: "shortage" | "overstock" | "balanced";
  revenueForecast: number;
  peakMonth: string;
  peakMonthIndex: number;
  priceSignal: string;
  priceSignalKey: "peak" | "off" | "stable";
  actions: string[];
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function linearTrend(series: number[]) {
  const n = series.length;
  const meanX = (n - 1) / 2;
  const meanY = series.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - meanX) * ((series[i] ?? 0) - meanY);
    den += (i - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  return { slope, intercept: meanY - slope * meanX };
}

function stdDev(series: number[]) {
  const mean = series.reduce((a, b) => a + b, 0) / series.length;
  const variance = series.reduce((a, b) => a + (b - mean) ** 2, 0) / series.length;
  return Math.sqrt(variance);
}

export function forecastGrain(grain: Grain, horizon = 6, monthIndex = new Date().getMonth()): GrainForecast {
  const history = grain.history.map(Number);
  const seasonality = grain.seasonality.map(Number);
  const { slope, intercept } = linearTrend(history);
  const n = history.length;
  const noise = stdDev(history.map((v, i) => v - (intercept + slope * i)));

  const points: ForecastPoint[] = history.map((value, i) => ({
    label: `W${i + 1}`,
    actual: value,
    predicted: Math.round(intercept + slope * i),
    low: Math.round(intercept + slope * i),
    high: Math.round(intercept + slope * i),
  }));

  for (let h = 1; h <= horizon; h++) {
    const seasonal = seasonality[(monthIndex + Math.floor(h / 4.3)) % 12] ?? 1;
    const base = (intercept + slope * (n - 1 + h)) * seasonal;
    const spread = noise * (1 + h * 0.22) * 1.6;
    points.push({
      label: `W${n + h}`,
      predicted: Math.max(0, Math.round(base)),
      low: Math.max(0, Math.round(base - spread)),
      high: Math.round(base + spread),
    });
  }

  const future = points.slice(n);
  const nextWeek = future[0]?.predicted ?? 0;
  const horizonTotal = future.reduce((a, p) => a + p.predicted, 0);
  const recentAvg = history.slice(-4).reduce((a, b) => a + b, 0) / 4;
  const growthPct = recentAvg === 0 ? 0 : ((nextWeek - recentAvg) / recentAvg) * 100;
  const confidencePct = Math.round(
    Math.max(62, Math.min(96, 96 - (noise / Math.max(recentAvg, 1)) * 180)),
  );

  const shortfall = horizonTotal - grain.stock;
  const recommendedProduction = Math.max(
    0,
    Math.min(shortfall + Math.round(nextWeek * 0.5), grain.capacity_per_week * horizon),
  );
  const weeksOfCover = nextWeek === 0 ? 99 : grain.stock / nextWeek;
  const risk: GrainForecast["risk"] =
    weeksOfCover < 2 ? "shortage" : weeksOfCover > 6 ? "overstock" : "balanced";

  const peakIdx = seasonality.reduce((best, v, i) => (v > (seasonality[best] ?? 0) ? i : best), 0);
  const seasonNow = seasonality[monthIndex] ?? 1;
  const priceSignalKey: GrainForecast["priceSignalKey"] =
    seasonNow >= 1.15 ? "peak" : seasonNow <= 0.92 ? "off" : "stable";
  const priceSignal =
    seasonNow >= 1.15
      ? "Peak season — hold stock, prices firm"
      : seasonNow <= 0.92
        ? "Off season — sell steadily, avoid stockpiling"
        : "Stable season — sell in planned lots";

  const actions: string[] = [];
  if (risk === "shortage") {
    actions.push(
      `Stock covers only ${weeksOfCover.toFixed(1)} weeks — start procuring ${Math.round(recommendedProduction)} ${grain.unit} now.`,
    );
  } else if (risk === "overstock") {
    actions.push(
      `You are holding ${weeksOfCover.toFixed(1)} weeks of cover — slow purchases and push sales this month.`,
    );
  } else {
    actions.push(`Cover of ${weeksOfCover.toFixed(1)} weeks is healthy — keep the current cycle.`);
  }
  actions.push(`Plan ${nextWeek} ${grain.unit} for next week and ${horizonTotal} for the next ${horizon} weeks.`);
  actions.push(`Demand peaks in ${MONTHS[peakIdx]} — line up buyers and storage before then.`);
  if (grain.msp) {
    actions.push(
      grain.price_per_unit >= grain.msp
        ? `Mandi rate ₹${grain.price_per_unit}/quintal is above MSP ₹${grain.msp} — good time to sell.`
        : `Mandi rate ₹${grain.price_per_unit}/quintal is below MSP ₹${grain.msp} — prefer procurement centres.`,
    );
  }

  return {
    grain,
    points,
    nextWeek,
    horizonTotal,
    growthPct,
    confidencePct,
    recommendedProduction,
    weeksOfCover,
    risk,
    revenueForecast: horizonTotal * Number(grain.price_per_unit),
    peakMonth: MONTHS[peakIdx] ?? "September",
    peakMonthIndex: peakIdx,
    priceSignal,
    priceSignalKey,
    actions,
  };
}

export const CATEGORY_TRENDS: Record<string, { signal: string; detail: string; impact: string }[]> = {
  Cereal: [
    {
      signal: "Public procurement drive",
      detail: "State agencies lifting cereal stocks ahead of the ration cycle.",
      impact: "+14%",
    },
    {
      signal: "Flour mill restocking",
      detail: "District mills booking forward contracts for the next quarter.",
      impact: "+9%",
    },
  ],
  Millet: [
    {
      signal: "Millet health demand",
      detail: "Urban retail and school nutrition programmes lifting millet offtake.",
      impact: "+22%",
    },
    {
      signal: "Export enquiries",
      detail: "Gulf buyers scouting cleaned, graded millet lots.",
      impact: "+11%",
    },
  ],
  Pulse: [
    {
      signal: "Dal price firmness",
      detail: "Low carry-over stocks keeping wholesale pulse prices strong.",
      impact: "+17%",
    },
    {
      signal: "Import policy watch",
      detail: "Any duty change can soften rates within weeks — sell in lots.",
      impact: "-6%",
    },
  ],
  Oilseed: [
    {
      signal: "Crushing margin recovery",
      detail: "Local expellers paying premiums for clean, dry seed.",
      impact: "+13%",
    },
    {
      signal: "Edible oil substitution",
      detail: "Buyers shifting to local cold-pressed oil as branded prices rise.",
      impact: "+8%",
    },
  ],
};

export const COMMON_TRENDS = [
  {
    signal: "Monsoon logistics delay",
    detail: "District transport slowdown adds 3-4 days to outbound dispatch.",
    impact: "-5%",
  },
  {
    signal: "Festive season buying",
    detail: "Fairs and festival demand lift village mandi volumes sharply.",
    impact: "+18%",
  },
];

export function formatINR(value: number) {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${Math.round(value)}`;
}

/* ---------------- Farm land planning ---------------- */

export type LandUnit = "acre" | "hectare" | "bigha" | "guntha";

export const LAND_UNITS: { value: LandUnit; label: string; acres: number }[] = [
  { value: "acre", label: "Acre", acres: 1 },
  { value: "hectare", label: "Hectare", acres: 2.47 },
  { value: "bigha", label: "Bigha", acres: 0.62 },
  { value: "guntha", label: "Guntha", acres: 0.025 },
];

type AgroSpec = {
  yieldPerAcre: number; // quintals
  seedKgPerAcre: number;
  costPerAcre: number; // ₹ inputs: seed, fertiliser, labour, irrigation
  daysToHarvest: number;
  sowingWindow: string;
  waterNeed: string;
};

const AGRO: Record<string, AgroSpec> = {
  wheat: { yieldPerAcre: 18, seedKgPerAcre: 40, costPerAcre: 16000, daysToHarvest: 130, sowingWindow: "Nov – mid Dec (Rabi)", waterNeed: "4–5 irrigations" },
  paddy: { yieldPerAcre: 22, seedKgPerAcre: 25, costPerAcre: 22000, daysToHarvest: 135, sowingWindow: "Jun – Jul (Kharif)", waterNeed: "High — standing water" },
  maize: { yieldPerAcre: 20, seedKgPerAcre: 8, costPerAcre: 15000, daysToHarvest: 100, sowingWindow: "Jun – Jul / Oct – Nov", waterNeed: "3–4 irrigations" },
  bajra: { yieldPerAcre: 9, seedKgPerAcre: 2, costPerAcre: 8000, daysToHarvest: 85, sowingWindow: "Jun – Jul (Kharif)", waterNeed: "Low — rainfed" },
  jowar: { yieldPerAcre: 10, seedKgPerAcre: 4, costPerAcre: 9000, daysToHarvest: 110, sowingWindow: "Jun – Jul / Sep – Oct", waterNeed: "Low — rainfed" },
  ragi: { yieldPerAcre: 8, seedKgPerAcre: 4, costPerAcre: 9500, daysToHarvest: 105, sowingWindow: "Jun – Jul (Kharif)", waterNeed: "Low — rainfed" },
  barley: { yieldPerAcre: 14, seedKgPerAcre: 36, costPerAcre: 12000, daysToHarvest: 120, sowingWindow: "Nov – Dec (Rabi)", waterNeed: "2–3 irrigations" },
  chana: { yieldPerAcre: 7, seedKgPerAcre: 30, costPerAcre: 12500, daysToHarvest: 110, sowingWindow: "Oct – Nov (Rabi)", waterNeed: "1–2 irrigations" },
  tur: { yieldPerAcre: 6, seedKgPerAcre: 6, costPerAcre: 13500, daysToHarvest: 165, sowingWindow: "Jun – Jul (Kharif)", waterNeed: "Low — 1 protective irrigation" },
  moong: { yieldPerAcre: 4.5, seedKgPerAcre: 8, costPerAcre: 9000, daysToHarvest: 70, sowingWindow: "Mar – Apr / Jul", waterNeed: "2 irrigations" },
  soybean: { yieldPerAcre: 10, seedKgPerAcre: 28, costPerAcre: 14500, daysToHarvest: 100, sowingWindow: "Jun – early Jul (Kharif)", waterNeed: "Rainfed + 1 top-up" },
  mustard: { yieldPerAcre: 7, seedKgPerAcre: 2, costPerAcre: 11000, daysToHarvest: 115, sowingWindow: "Oct – Nov (Rabi)", waterNeed: "2 irrigations" },
};

const CATEGORY_AGRO: Record<string, AgroSpec> = {
  Cereal: AGRO["wheat"]!,
  Millet: AGRO["bajra"]!,
  Pulse: AGRO["chana"]!,
  Oilseed: AGRO["mustard"]!,
};

export type LandPlan = {
  acres: number;
  spec: AgroSpec;
  seedKg: number;
  expectedYield: number; // quintals
  lowYield: number;
  highYield: number;
  inputCost: number;
  grossRevenue: number;
  netProfit: number;
  profitPerAcre: number;
  breakEvenPrice: number;
  demandCoveragePct: number; // % of 6-week forecast demand this land covers
  suggestedAcres: number; // acres needed to exactly meet forecast demand
  harvestDate: string;
  harvestMonthIndex: number;
  harvestYear: number;
  steps: string[];
};

export function computeLandPlan(forecast: GrainForecast, acres: number): LandPlan {
  const g = forecast.grain;
  const spec = AGRO[g.slug] ?? CATEGORY_AGRO[g.category] ?? AGRO["wheat"]!;
  const yieldFactor = forecast.confidencePct / 100;

  const expectedYield = acres * spec.yieldPerAcre;
  const lowYield = expectedYield * (0.78 + yieldFactor * 0.08);
  const highYield = expectedYield * 1.18;

  const inputCost = acres * spec.costPerAcre;
  const grossRevenue = expectedYield * Number(g.price_per_unit);
  const netProfit = grossRevenue - inputCost;
  const breakEvenPrice = expectedYield === 0 ? 0 : inputCost / expectedYield;

  const demandCoveragePct =
    forecast.horizonTotal === 0 ? 0 : (expectedYield / forecast.horizonTotal) * 100;
  const suggestedAcres = forecast.horizonTotal / spec.yieldPerAcre;

  const harvest = new Date();
  harvest.setDate(harvest.getDate() + spec.daysToHarvest);
  const harvestDate = `${MONTHS[harvest.getMonth()]} ${harvest.getFullYear()}`;

  const steps: string[] = [
    `Sow ${acres.toFixed(2)} acres in the ${spec.sowingWindow} window using about ${Math.round(acres * spec.seedKgPerAcre)} kg of certified seed.`,
    `Budget ${formatINR(inputCost)} for seed, fertiliser, labour and irrigation (${spec.waterNeed}).`,
    `Expect ${expectedYield.toFixed(1)} ${g.unit} at harvest around ${harvestDate} (range ${lowYield.toFixed(1)}–${highYield.toFixed(1)}).`,
  ];

  if (demandCoveragePct > 130) {
    steps.push(
      `This land produces ${Math.round(demandCoveragePct)}% of forecast 6-week demand — book extra buyers or storage, or keep about ${suggestedAcres.toFixed(2)} acres under ${g.name} and rotate the rest.`,
    );
  } else if (demandCoveragePct < 70) {
    steps.push(
      `This covers only ${Math.round(demandCoveragePct)}% of forecast demand — ${suggestedAcres.toFixed(2)} acres would meet it fully; add area or buy from nearby farmers.`,
    );
  } else {
    steps.push(
      `Area is well matched — ${Math.round(demandCoveragePct)}% of forecast demand comes from your own field.`,
    );
  }

  steps.push(
    netProfit > 0
      ? `At the current mandi rate ₹${g.price_per_unit}/${g.unit} you clear about ${formatINR(netProfit)} (${formatINR(netProfit / Math.max(acres, 0.01))} per acre). Break-even price is ₹${Math.round(breakEvenPrice)}.`
      : `At ₹${g.price_per_unit}/${g.unit} this land runs a loss — you need at least ₹${Math.round(breakEvenPrice)}/${g.unit}. Cut input cost or switch part of the land to another crop.`,
  );

  if (g.msp && g.price_per_unit < g.msp) {
    steps.push(`Register at the procurement centre — MSP ₹${g.msp} is above the mandi rate of ₹${g.price_per_unit}.`);
  }

  return {
    acres,
    spec,
    seedKg: acres * spec.seedKgPerAcre,
    expectedYield,
    lowYield,
    highYield,
    inputCost,
    grossRevenue,
    netProfit,
    profitPerAcre: netProfit / Math.max(acres, 0.01),
    breakEvenPrice,
    demandCoveragePct,
    suggestedAcres,
    harvestDate,
    harvestMonthIndex: harvest.getMonth(),
    harvestYear: harvest.getFullYear(),
    steps,
  };
}

