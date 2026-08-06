import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, Zap, ShieldCheck, Clock, Languages, ArrowRight } from "lucide-react";
import { SECTORS } from "@/lib/sectors";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GramForecast — AI Demand Prediction for Village Enterprises" },
      {
        name: "description",
        content:
          "AI demand forecasting for farmers, dairies, fisheries and rural enterprises. Search any product and get demand, price signal, production and inventory plans in English, Marathi, Tamil or Telugu.",
      },
      {
        property: "og:title",
        content: "GramForecast — AI Demand Prediction for Village Enterprises",
      },
      {
        property: "og:description",
        content:
          "Forecast demand for farming, dairy, fishery and rural enterprise products in one click — in your own language.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { t } = useI18n();

  const why = [
    { icon: Zap, t: t("home.why1.t"), b: t("home.why1.b") },
    { icon: ShieldCheck, t: t("home.why2.t"), b: t("home.why2.b") },
    { icon: Clock, t: t("home.why3.t"), b: t("home.why3.b") },
    { icon: Languages, t: t("home.why4.t"), b: t("home.why4.b") },
  ];

  return (
    <main>
      <section className="hero-aurora relative px-4 pb-24 pt-12 sm:px-6 sm:pb-28 sm:pt-16">
        <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
          <div className="glass-panel mx-auto inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-primary-foreground">
            <Sparkles className="size-3.5" />
            {t("home.badge")}
          </div>
          <h1 className="shine-text mt-5 font-display text-4xl font-semibold leading-tight sm:text-6xl">
            {t("home.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm text-primary-foreground/85 sm:text-base">
            {t("home.subtitle")}
          </p>
        </div>
      </section>

      <div className="mx-auto -mt-16 w-full max-w-6xl px-4 sm:px-6">
        <h2 className="sr-only">{t("home.chooseWork")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SECTORS.map((s) => (
            <Link
              key={s.slug}
              to={s.path}
              className="surface-card lift-card rise-in group flex items-start gap-4 p-5"
            >
              <span
                className={`inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.glow} text-white shadow-lg transition-transform group-hover:scale-105`}
              >
                <s.icon className="size-7" />
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold">{t(`sector.${s.slug}.name`)}</h3>
                <p className="text-sm font-medium text-accent">{t(`sector.${s.slug}.tagline`)}</p>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                  {t(`sector.${s.slug}.about`)}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                  {t("home.explore")} <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="font-display text-2xl font-semibold">{t("home.why")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((c) => (
              <div key={c.t} className="surface-card lift-card p-5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl gradient-harvest text-accent-foreground">
                  <c.icon className="size-5" />
                </span>
                <h3 className="mt-3 text-base font-semibold">{c.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.b}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
