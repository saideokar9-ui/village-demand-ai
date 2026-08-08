import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Sparkles, ArrowRight, LogOut, Target, PackageSearch } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { SECTORS } from "@/lib/sectors";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your RuralAI dashboard" },
      { name: "description", content: "Personalized AI demand forecasts, price signals and plans for your rural business." },
      { property: "og:title", content: "Your RuralAI dashboard" },
      { property: "og:description", content: "Personalized AI demand intelligence for your rural business." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardPage,
});

type Row = { full_name: string; village: string; district: string; onboarding_completed: boolean };
type Biz = { business_name: string; occupations: string[]; products: string[]; goals: string[] };

function DashboardPage() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [profile, setProfile] = useState<Row | null>(null);
  const [biz, setBiz] = useState<Biz | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const [p, b] = await Promise.all([
        supabase.from("profiles").select("full_name, village, district, onboarding_completed").eq("id", user.id).maybeSingle(),
        supabase.from("business_profiles").select("business_name, occupations, products, goals").eq("user_id", user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      setProfile((p.data as Row) ?? null);
      setBiz((b.data as Biz) ?? null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (loading) {
    return (
      <main className="grid min-h-[60dvh] place-items-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </main>
    );
  }

  const name = profile?.full_name?.trim() || "there";

  return (
    <main className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-6xl">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> RuralAI
            </span>
            <h1 className="mt-3 truncate font-display text-3xl font-semibold sm:text-4xl">
              {t("greet.hi", { name })}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {biz?.business_name || "Your enterprise"}
              {profile?.village ? ` · ${profile.village}, ${profile.district}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-input px-4 py-2 text-sm font-semibold hover:bg-secondary"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </header>

        {!profile?.onboarding_completed ? (
          <Link to="/onboarding" className="surface-card mt-6 flex items-center justify-between gap-4 p-5">
            <span>
              <span className="block font-display text-lg font-semibold">Finish your setup</span>
              <span className="block text-sm text-muted-foreground">
                Two minutes to personalize every forecast to your business.
              </span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-primary" />
          </Link>
        ) : null}

        {biz?.products?.length ? (
          <section className="mt-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
              <PackageSearch className="size-5 text-primary" /> Your products
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {biz.products.map((p) => (
                <span key={p} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm">{p}</span>
              ))}
            </div>
          </section>
        ) : null}

        {biz?.goals?.length ? (
          <section className="mt-8">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
              <Target className="size-5 text-primary" /> Your goals
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {biz.goals.map((g) => (
                <span key={g} className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">{g}</span>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">Run a forecast</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {SECTORS.map((s) => (
              <Link key={s.slug} to={s.path} className="surface-card lift-card flex items-start gap-4 p-5">
                <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${s.glow} text-white`}>
                  <s.icon className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-semibold">{t(`sector.${s.slug}.name`)}</span>
                  <span className="block text-sm text-muted-foreground">{t(`sector.${s.slug}.tagline`)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
