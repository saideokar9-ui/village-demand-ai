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
  priceSignal: string;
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
    priceSignal,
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
