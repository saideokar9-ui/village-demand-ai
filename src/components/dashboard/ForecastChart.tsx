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

export function ForecastChart({ forecast }: { forecast: GrainForecast }) {
  const lastActual = forecast.points.filter((p) => p.actual !== undefined).length - 1;
  const data = forecast.points.map((p, i) => ({
    label: p.label,
    actual: p.actual ?? null,
    predicted: p.actual === undefined ? p.predicted : i === lastActual ? p.actual : null,
    band: p.actual === undefined || i === lastActual ? [p.low, p.high] : null,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
            tickLine={false}
            axisLine={false}
            width={46}
          />
          <Tooltip
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid var(--color-border)",
              borderRadius: "12px",
              fontSize: "12px",
            }}
            formatter={(value: unknown, name: string) => {
              if (Array.isArray(value)) return [`${value[0]} – ${value[1]}`, "Confidence range"];
              return [value as number, name === "actual" ? "Actual demand" : "AI forecast"];
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px" }}
            formatter={(value) =>
              value === "actual"
                ? "Actual demand"
                : value === "predicted"
                  ? "AI forecast"
                  : "Confidence range"
            }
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
            stroke="var(--color-chart-1)"
            strokeWidth={2.5}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="predicted"
            stroke="var(--color-chart-2)"
            strokeWidth={2.5}
            strokeDasharray="5 4"
            dot={{ r: 2.5 }}
            connectNulls
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
