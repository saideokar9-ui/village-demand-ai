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
  "id, slug, name, local_name, category, unit, price_per_unit, msp, stock, capacity_per_week, region, sector, history, seasonality";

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

const ListInput = z.object({ sector: z.string().max(24).optional() });

export const listGrains = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => ListInput.parse(input ?? {}))
  .handler(async ({ data: input }) => {
  let q = publicClient().from("grains").select(COLUMNS);
  if (input.sector) q = q.eq("sector", input.sector);
  const { data, error } = await q.order("name");
  if (error) throw new Error("Could not load the grain catalogue.");
  return (data ?? []).map((row) => normalise(row as Record<string, unknown>));
});

const PredictInput = z.object({ query: z.string().min(1).max(80), sector: z.string().max(24).optional() });

export type PredictResult = {
  match: GrainForecast | null;
  suggestions: { slug: string; name: string; local_name: string }[];
};

export const predictGrain = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PredictInput.parse(input))
  .handler(async ({ data }): Promise<PredictResult> => {
    const supabase = publicClient();

    /**
     * PostgREST `or=(...)` uses commas and parentheses as syntax, so a raw
     * query like "Bajra (Pearl Millet)" broke the filter and returned an error.
     * Strip every reserved character and search the plain words instead.
     */
    const clean = (value: string) =>
      value
        .replace(/[(),.*"'\\%]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const runSearch = async (term: string) => {
      let search = supabase
        .from("grains")
        .select(COLUMNS)
        .or(
          `name.ilike.%${term}%,local_name.ilike.%${term}%,slug.ilike.%${term}%,category.ilike.%${term}%`,
        );
      if (data.sector) search = search.eq("sector", data.sector);
      return search.limit(5);
    };

    const full = clean(data.query);
    if (!full) {
      let fallback = supabase.from("grains").select("slug, name, local_name");
      if (data.sector) fallback = fallback.eq("sector", data.sector);
      const { data: all } = await fallback.order("name").limit(8);
      return { match: null, suggestions: (all ?? []) as PredictResult["suggestions"] };
    }

    let { data: rows, error } = await runSearch(full);
    if (error) throw new Error("Could not reach the grain database.");

    // "Bajra Pearl Millet" as a whole matches nothing, so retry word by word.
    if (!rows || rows.length === 0) {
      const words = full.split(" ").filter((w) => w.length > 2);
      for (const word of words) {
        const attempt = await runSearch(word);
        if (attempt.error) continue;
        if (attempt.data && attempt.data.length > 0) {
          rows = attempt.data;
          break;
        }
      }
    }

    if (!rows || rows.length === 0) {
      let fallback = supabase.from("grains").select("slug, name, local_name");
      if (data.sector) fallback = fallback.eq("sector", data.sector);
      const { data: all } = await fallback.order("name").limit(8);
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
