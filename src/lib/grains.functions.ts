import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { forecastGrain, type Grain, type GrainForecast } from "./forecast";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const url = process.env["SUPABASE_URL"]!;
  return createClient(url, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const COLUMNS =
  "id, slug, name, local_name, category, unit, price_per_unit, msp, stock, capacity_per_week, region, history, seasonality";

function normalise(row: Record<string, unknown>): Grain {
  return {
    ...(row as unknown as Grain),
    price_per_unit: Number(row["price_per_unit"]),
    msp: row["msp"] === null ? null : Number(row["msp"]),
    stock: Number(row["stock"]),
    capacity_per_week: Number(row["capacity_per_week"]),
    history: (row["history"] as unknown[]).map(Number),
    seasonality: (row["seasonality"] as unknown[]).map(Number),
  };
}

export const listGrains = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await publicClient().from("grains").select(COLUMNS).order("name");
  if (error) throw new Error("Could not load the grain catalogue.");
  return (data ?? []).map((row) => normalise(row as Record<string, unknown>));
});

const PredictInput = z.object({ query: z.string().min(1).max(80) });

export type PredictResult = {
  match: GrainForecast | null;
  suggestions: { slug: string; name: string; local_name: string }[];
};

export const predictGrain = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PredictInput.parse(input))
  .handler(async ({ data }): Promise<PredictResult> => {
    const supabase = publicClient();
    const q = data.query.trim();

    const { data: rows, error } = await supabase
      .from("grains")
      .select(COLUMNS)
      .or(`name.ilike.%${q}%,local_name.ilike.%${q}%,slug.ilike.%${q}%,category.ilike.%${q}%`)
      .limit(5);

    if (error) throw new Error("Could not reach the grain database.");

    if (!rows || rows.length === 0) {
      const { data: all } = await supabase.from("grains").select("slug, name, local_name").order("name");
      return { match: null, suggestions: (all ?? []) as PredictResult["suggestions"] };
    }

    const grain = normalise(rows[0] as Record<string, unknown>);
    return {
      match: forecastGrain(grain),
      suggestions: rows.slice(1).map((r) => ({
        slug: String((r as Record<string, unknown>)["slug"]),
        name: String((r as Record<string, unknown>)["name"]),
        local_name: String((r as Record<string, unknown>)["local_name"]),
      })),
    };
  });
