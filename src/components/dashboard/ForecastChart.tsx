import {
  Area,
  ComposedChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GrainForecast } from "@/lib/forecast";
import { useI18n } from "@/lib/i18n";

export function ForecastChart({ forecast }: { forecast: GrainForecast }) {
  const { t } = useI18n();
  const lastActual = forecast.points.filter((p) => p.actual !== undefined).length - 1;
  const data = forecast.points.map((p, i) => ({
    label: p.label,
    actual: p.actual ?? null,
    predicted: p.actual === undefined ? p.predicted : i === lastActual ? p.actual : null,
    band: p.actual === undefined || i === lastActual ? [p.low, p.high] : null,
  }));

  const labels: Record<string, string> = {
    actual: t("chart.actual"),
    predicted: t("chart.forecast"),
    band: t("chart.range"),
  };

  return (
    <div className="chart-futuristic relative h-[320px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 10, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.42} />
              <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="actualStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--color-chart-1)" />
              <stop offset="100%" stopColor="var(--color-chart-3)" />
            </linearGradient>
            <linearGradient id="predStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--color-chart-3)" />
              <stop offset="100%" stopColor="var(--color-chart-4)" />
            </linearGradient>
            <filter id="lineGlow" x="-30%" y="-60%" width="160%" height="260%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <CartesianGrid
            strokeDasharray="2 8"
            stroke="var(--color-border)"
            strokeOpacity={0.9}
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            width={46}
          />
          <Tooltip
            cursor={{ stroke: "var(--color-chart-3)", strokeWidth: 1, strokeDasharray: "4 4" }}
            contentStyle={{
              background: "color-mix(in oklab, var(--color-card) 88%, transparent)",
              border: "1px solid color-mix(in oklab, var(--color-chart-3) 45%, transparent)",
              borderRadius: "14px",
              fontSize: "12px",
              boxShadow: "0 18px 40px -20px color-mix(in oklab, var(--color-chart-3) 70%, transparent)",
              backdropFilter: "blur(8px)",
            }}
            formatter={(value: unknown, name: string) => {
              if (Array.isArray(value)) return [`${value[0]} – ${value[1]}`, labels["band"]];
              return [value as number, labels[name] ?? name];
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px", paddingTop: 6 }}
            iconType="plainline"
            formatter={(value) => labels[value] ?? value}
          />
          <Area
            type="monotone"
            dataKey="band"
            stroke="none"
            fill="url(#bandFill)"
            connectNulls
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="actual"
            stroke="url(#actualStroke)"
            strokeWidth={3}
            dot={false}
            connectNulls
            filter="url(#lineGlow)"
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="url(#predStroke)"
            strokeWidth={3}
            strokeDasharray="6 5"
            dot={{ r: 3, strokeWidth: 0, fill: "var(--color-chart-4)" }}
            activeDot={{ r: 5 }}
            connectNulls
            filter="url(#lineGlow)"
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
