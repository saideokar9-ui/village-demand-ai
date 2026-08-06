import { Wheat, Milk, Fish, Store, type LucideIcon } from "lucide-react";

export type SectorSlug = "farming" | "dairy" | "fishery" | "enterprise";

export type SectorMeta = {
  slug: SectorSlug;
  path: "/farming" | "/dairy" | "/fishery" | "/enterprise";
  icon: LucideIcon;
  example: string;
  /** tailwind gradient classes for the sector accent */
  glow: string;
  seoTitle: string;
  seoDescription: string;
};

export const SECTORS: SectorMeta[] = [
  {
    slug: "farming",
    path: "/farming",
    icon: Wheat,
    example: "Wheat",
    glow: "from-amber-400/90 to-orange-500/90",
    seoTitle: "Farming demand forecast — crops, pulses & millets | GramForecast",
    seoDescription:
      "Search any crop and get an AI demand forecast, mandi price vs MSP signal, sowing plan and land-wise cost and profit plan for your farm.",
  },
  {
    slug: "dairy",
    path: "/dairy",
    icon: Milk,
    example: "Milk",
    glow: "from-sky-300/90 to-cyan-500/90",
    seoTitle: "Dairy demand forecast — milk, curd, paneer & ghee | GramForecast",
    seoDescription:
      "AI demand prediction for village dairies: forecast milk offtake, plan chilling and processing capacity and time paneer and ghee for peak demand.",
  },
  {
    slug: "fishery",
    path: "/fishery",
    icon: Fish,
    example: "Rohu",
    glow: "from-teal-300/90 to-blue-500/90",
    seoTitle: "Fishery demand forecast — pond fish, prawn & dried fish | GramForecast",
    seoDescription:
      "AI demand prediction for fish farmers and pond cooperatives: plan stocking and harvest cycles, avoid price crashes and find the strongest buying months.",
  },
  {
    slug: "enterprise",
    path: "/enterprise",
    icon: Store,
    example: "Jaggery",
    glow: "from-fuchsia-400/90 to-rose-500/90",
    seoTitle: "Rural enterprise demand forecast — craft, food units & SHGs | GramForecast",
    seoDescription:
      "AI demand prediction for rural micro enterprises and self-help groups: forecast orders for jaggery, papad, honey, handloom and craft products.",
  },
];

export function getSector(slug: SectorSlug): SectorMeta {
  return SECTORS.find((s) => s.slug === slug)!;
}
