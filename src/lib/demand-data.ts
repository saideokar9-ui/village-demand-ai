export type Product = {
  id: string;
  name: string;
  category: string;
  unit: string;
  pricePerUnit: number;
  stock: number;
  productionCapacityPerWeek: number;
  history: number[]; // last 12 weeks of units sold
  seasonality: number[]; // 12-month index, 1 = average
};

export const products: Product[] = [
  {
    id: "handloom-saree",
    name: "Handloom Cotton Saree",
    category: "Textiles",
    unit: "pcs",
    pricePerUnit: 1450,
    stock: 210,
    productionCapacityPerWeek: 60,
    history: [38, 42, 45, 41, 49, 53, 51, 58, 62, 60, 67, 71],
    seasonality: [0.9, 0.85, 0.95, 1.0, 1.05, 0.9, 0.85, 1.1, 1.35, 1.4, 1.15, 1.0],
  },
  {
    id: "mustard-oil",
    name: "Cold-Pressed Mustard Oil",
    category: "Food Processing",
    unit: "litres",
    pricePerUnit: 210,
    stock: 1450,
    productionCapacityPerWeek: 420,
    history: [280, 295, 305, 288, 310, 322, 318, 335, 341, 355, 362, 370],
    seasonality: [1.15, 1.05, 0.95, 0.9, 0.85, 0.9, 0.95, 1.0, 1.1, 1.2, 1.25, 1.2],
  },
  {
    id: "bamboo-basket",
    name: "Bamboo Storage Basket",
    category: "Handicraft",
    unit: "pcs",
    pricePerUnit: 380,
    stock: 240,
    productionCapacityPerWeek: 95,
    history: [64, 58, 71, 69, 75, 80, 78, 86, 91, 88, 97, 104],
    seasonality: [0.95, 0.9, 1.0, 1.05, 1.0, 0.95, 0.9, 1.05, 1.3, 1.35, 1.2, 1.05],
  },
  {
    id: "organic-honey",
    name: "Forest Organic Honey",
    category: "Food Processing",
    unit: "kg",
    pricePerUnit: 640,
    stock: 155,
    productionCapacityPerWeek: 70,
    history: [52, 55, 49, 58, 61, 57, 64, 66, 63, 69, 72, 70],
    seasonality: [1.2, 1.1, 1.0, 0.9, 0.8, 0.75, 0.8, 0.95, 1.05, 1.15, 1.25, 1.3],
  },
  {
    id: "terracotta-set",
    name: "Terracotta Dinner Set",
    category: "Pottery",
    unit: "sets",
    pricePerUnit: 890,
    stock: 130,
    productionCapacityPerWeek: 40,
    history: [22, 25, 24, 28, 31, 29, 34, 36, 38, 41, 39, 45],
    seasonality: [0.9, 0.9, 1.0, 1.1, 1.05, 0.85, 0.8, 1.0, 1.25, 1.45, 1.2, 1.0],
  },
  {
    id: "jute-bag",
    name: "Jute Shopping Bag",
    category: "Handicraft",
    unit: "pcs",
    pricePerUnit: 260,
    stock: 1180,
    productionCapacityPerWeek: 300,
    history: [210, 225, 218, 240, 236, 251, 248, 262, 258, 271, 266, 280],
    seasonality: [1.0, 1.0, 1.05, 1.1, 1.05, 1.0, 0.95, 1.0, 1.15, 1.2, 1.05, 1.0],
  },
];

/** Least-squares linear trend over the history window. */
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

export type ForecastPoint = {
  label: string;
  actual?: number;
  predicted: number;
  low: number;
  high: number;
};

export type ProductForecast = {
  product: Product;
  points: ForecastPoint[];
  nextWeek: number;
  horizonTotal: number;
  growthPct: number;
  confidencePct: number;
  recommendedProduction: number;
  weeksOfCover: number;
  risk: "shortage" | "overstock" | "balanced";
  revenueForecast: number;
};

const MONTH_INDEX = 8; // planning month used for the seasonal index (September)

export function forecastProduct(product: Product, horizon = 6): ProductForecast {
  const { slope, intercept } = linearTrend(product.history);
  const n = product.history.length;
  const noise = stdDev(product.history.map((v, i) => v - (intercept + slope * i)));

  const points: ForecastPoint[] = product.history.map((value, i) => ({
    label: `W${i + 1}`,
    actual: value,
    predicted: Math.round(intercept + slope * i),
    low: Math.round(intercept + slope * i),
    high: Math.round(intercept + slope * i),
  }));

  for (let h = 1; h <= horizon; h++) {
    const seasonal = product.seasonality[(MONTH_INDEX + Math.floor(h / 4.3)) % 12] ?? 1;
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
  const recentAvg = product.history.slice(-4).reduce((a, b) => a + b, 0) / 4;
  const growthPct = recentAvg === 0 ? 0 : ((nextWeek - recentAvg) / recentAvg) * 100;
  const confidencePct = Math.round(
    Math.max(62, Math.min(96, 96 - (noise / Math.max(recentAvg, 1)) * 180)),
  );

  const demandUntilRestock = horizonTotal;
  const shortfall = demandUntilRestock - product.stock;
  const recommendedProduction = Math.max(
    0,
    Math.min(shortfall + Math.round(nextWeek * 0.5), product.productionCapacityPerWeek * horizon),
  );
  const weeksOfCover = nextWeek === 0 ? 99 : product.stock / nextWeek;
  const risk: ProductForecast["risk"] =
    weeksOfCover < 2 ? "shortage" : weeksOfCover > 6 ? "overstock" : "balanced";

  return {
    product,
    points,
    nextWeek,
    horizonTotal,
    growthPct,
    confidencePct,
    recommendedProduction,
    weeksOfCover,
    risk,
    revenueForecast: horizonTotal * product.pricePerUnit,
  };
}

export const forecasts = products.map((p) => forecastProduct(p));

export const marketTrends = [
  {
    signal: "Festive season procurement",
    detail: "Regional fairs and Durga Puja orders lift handicraft demand from week 14.",
    impact: "+28%",
    direction: "up" as const,
    categories: ["Handicraft", "Textiles", "Pottery"],
  },
  {
    signal: "Edible oil price softening",
    detail: "Bulk buyers switching to local cold-pressed oil as branded prices rise.",
    impact: "+12%",
    direction: "up" as const,
    categories: ["Food Processing"],
  },
  {
    signal: "Monsoon logistics delays",
    detail: "District transport slowdown adds 3-4 days to dispatch on outbound orders.",
    impact: "-6%",
    direction: "down" as const,
    categories: ["All categories"],
  },
  {
    signal: "Online marketplace listings",
    detail: "Jute and bamboo listings converting 2.1x better than last quarter.",
    impact: "+19%",
    direction: "up" as const,
    categories: ["Handicraft"],
  },
];

export function formatINR(value: number) {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2)} L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}K`;
  return `₹${Math.round(value)}`;
}
