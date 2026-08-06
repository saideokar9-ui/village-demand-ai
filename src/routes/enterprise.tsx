import { createFileRoute } from "@tanstack/react-router";
import { SectorExplorer } from "@/components/dashboard/SectorExplorer";
import { getSector } from "@/lib/sectors";

const meta = getSector("enterprise");

export const Route = createFileRoute("/enterprise")({
  head: () => ({
    meta: [
      { title: meta.seoTitle },
      { name: "description", content: meta.seoDescription },
      { property: "og:title", content: meta.seoTitle },
      { property: "og:description", content: meta.seoDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <SectorExplorer sector="enterprise" />,
});
