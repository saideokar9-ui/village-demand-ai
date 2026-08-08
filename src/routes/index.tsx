import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Clock,
  Languages,
  ArrowRight,
  Phone,
  MessageCircle,
  Check,
  Rocket,
} from "lucide-react";
import { SECTORS } from "@/lib/sectors";
import { useI18n } from "@/lib/i18n";

const HELPLINE_DISPLAY = "+91 94208 18269";
const HELPLINE_TEL = "+919420818269";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RuralAI — AI Demand Intelligence for Rural Businesses" },
      {
        name: "description",
        content:
          "RuralAI forecasts demand for farmers, dairies, fisheries and rural enterprises. Get demand, price signals, land plans and PDF reports in 8 Indian languages.",
      },
      { property: "og:title", content: "RuralAI — AI Demand Intelligence for Rural Businesses" },
      {
        property: "og:description",
        content:
          "Forecast demand, plan production and cut inventory loss — in one click, in your own language.",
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

  const plans = [
    { name: t("price.free.name"), price: t("price.free.price"), body: t("price.free.body"), live: true },
    { name: t("price.pro.name"), price: "—", body: t("price.pro.body"), live: false },
    { name: t("price.coop.name"), price: "—", body: t("price.coop.body"), live: false },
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
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/auth"
              search={{ mode: "signup" }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary-foreground px-6 text-sm font-semibold text-primary shadow-lg transition-transform hover:scale-[1.03]"
            >
              <Rocket className="size-4" /> {t("home.chooseWork")}
            </Link>
            <a
              href="#solutions"
              className="glass-panel inline-flex min-h-11 items-center gap-2 px-6 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              {t("home.explore")} <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-16 w-full max-w-6xl px-4 sm:px-6">
        <section id="solutions" className="scroll-mt-24">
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
                  <h3 className="font-display text-xl font-semibold">
                    {t(`sector.${s.slug}.name`)}
                  </h3>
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
        </section>

        <section id="features" className="mt-14 scroll-mt-24">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">{t("home.why")}</h2>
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

        <section id="pricing" className="mt-16 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold sm:text-3xl">
                {t("price.title")}
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">{t("price.sub")}</p>
            </div>
            <span className="rounded-full gradient-harvest px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-accent-foreground shadow">
              {t("price.soon")}
            </span>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`surface-card lift-card relative overflow-hidden p-6 ${p.live ? "ring-glow" : ""}`}
              >
                {!p.live ? (
                  <span className="absolute right-4 top-4 rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary-foreground">
                    {t("price.soon")}
                  </span>
                ) : null}
                <h3 className="font-display text-xl font-semibold">{p.name}</h3>
                <p className="mt-2 font-display text-4xl font-semibold text-primary">{p.price}</p>
                <p className="mt-3 text-sm text-muted-foreground">{p.body}</p>
                {p.live ? (
                  <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <Check className="size-4" /> {t("price.notify")}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="mt-16 scroll-mt-24">
          <div className="surface-card ring-glow overflow-hidden">
            <div className="gradient-field flex flex-wrap items-center justify-between gap-6 p-7">
              <div>
                <h2 className="font-display text-2xl font-semibold text-primary-foreground sm:text-3xl">
                  {t("contact.title")}
                </h2>
                <p className="mt-1 text-sm text-primary-foreground/80">{t("contact.sub")}</p>
                <p className="mt-4 text-xs font-medium uppercase tracking-[0.25em] text-primary-foreground/65">
                  {t("contact.helpline")}
                </p>
                <p className="shine-text font-display text-3xl font-semibold sm:text-4xl">
                  {HELPLINE_DISPLAY}
                </p>
                <p className="mt-1 text-xs text-primary-foreground/70">{t("contact.hours")}</p>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={`tel:${HELPLINE_TEL}`}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary-foreground px-6 text-sm font-semibold text-primary shadow-lg transition-transform hover:scale-[1.03]"
                >
                  <Phone className="size-4" /> {t("contact.call")}
                </a>
                <a
                  href={`https://wa.me/${HELPLINE_TEL.replace("+", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="glass-panel inline-flex min-h-11 items-center justify-center gap-2 px-6 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
                >
                  <MessageCircle className="size-4" /> {t("contact.whatsapp")}
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
