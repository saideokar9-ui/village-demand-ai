import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Sparkles,
  User,
  Briefcase,
  Building2,
  Tractor,
  PackageSearch,
  Target,
  BellRing,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import {
  ASSET_GROUPS,
  BUSINESS_SIZES,
  BUSINESS_TYPES,
  EDUCATION_LEVELS,
  GENDERS,
  GOALS,
  INCOME_RANGES,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_TOPICS,
  OCCUPATIONS,
  PERMISSIONS,
  PRODUCT_GROUPS,
  REVENUE_RANGES,
  INDIAN_STATES,
} from "@/lib/onboarding-options";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Set up your RuralAI workspace" },
      {
        name: "description",
        content:
          "Tell RuralAI about your rural business so every demand forecast, price alert and profit plan is personalized to you.",
      },
      { property: "og:title", content: "Set up your RuralAI workspace" },
      {
        property: "og:description",
        content: "A guided setup that personalizes AI demand intelligence to your farm or enterprise.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OnboardingPage,
});

const STEPS = [
  { id: 1, title: "Your profile", icon: User },
  { id: 2, title: "What you do", icon: Briefcase },
  { id: 3, title: "Business details", icon: Building2 },
  { id: 4, title: "Your assets", icon: Tractor },
  { id: 5, title: "Products", icon: PackageSearch },
  { id: 6, title: "Your goals", icon: Target },
  { id: 7, title: "Alerts", icon: BellRing },
  { id: 8, title: "Permissions", icon: ShieldCheck },
];

type Assets = Record<string, string | number | boolean>;

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
    active
      ? "border-primary bg-primary text-primary-foreground shadow-sm"
      : "border-border bg-card text-foreground hover:border-primary/50 hover:bg-secondary"
  }`;

const inputCls =
  "w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

function OnboardingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // step 1
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [education, setEducation] = useState("");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [village, setVillage] = useState("");
  // step 2
  const [occupations, setOccupations] = useState<string[]>([]);
  const [experience, setExperience] = useState("");
  const [primaryIncome, setPrimaryIncome] = useState("");
  const [secondaryIncome, setSecondaryIncome] = useState("");
  // step 3
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [businessSize, setBusinessSize] = useState("");
  const [years, setYears] = useState("");
  const [workers, setWorkers] = useState("");
  const [revenue, setRevenue] = useState("");
  const [income, setIncome] = useState("");
  // step 4
  const [assets, setAssets] = useState<Assets>({});
  // step 5
  const [products, setProducts] = useState<string[]>([]);
  // step 6
  const [goals, setGoals] = useState<string[]>([]);
  // step 7
  const [channels, setChannels] = useState<string[]>(["WhatsApp"]);
  const [topics, setTopics] = useState<string[]>(["Daily Forecast", "Price Alerts"]);
  // step 8
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled || !data) return;
        setFullName(data.full_name || "");
        setPhone(data.phone || "");
        setState(data.state || "");
        setDistrict(data.district || "");
        setVillage(data.village || "");
        if (data.onboarding_completed) navigate({ to: "/dashboard", replace: true });
      });
    return () => {
      cancelled = true;
    };
  }, [user, navigate]);

  const assetGroups = useMemo(
    () => ASSET_GROUPS.filter((g) => g.match.some((m) => occupations.includes(m))),
    [occupations],
  );

  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const canContinue = () => {
    if (step === 1) return fullName.trim().length > 1 && state && district.trim() && village.trim();
    if (step === 2) return occupations.length > 0;
    if (step === 5) return products.length > 0;
    if (step === 6) return goals.length > 0;
    if (step === 8) return Boolean(permissions["privacy"] && permissions["terms"]);
    return true;
  };

  async function finish() {
    if (!user) return;
    setBusy(true);
    setError(null);

    const { error: pErr } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        age: age ? Number(age) : null,
        gender: gender || null,
        education: education || null,
        phone: phone.trim(),
        state,
        district: district.trim(),
        village: village.trim(),
        experience_years: experience ? Number(experience) : null,
        onboarding_completed: true,
        onboarding_step: 8,
      })
      .eq("id", user.id);

    const { error: bErr } = await supabase.from("business_profiles").upsert(
      {
        user_id: user.id,
        business_name: businessName.trim() || `${fullName.trim() || "My"} enterprise`,
        business_type: businessType || null,
        business_size: businessSize || null,
        years_in_business: years ? Number(years) : null,
        worker_count: workers ? Number(workers) : null,
        annual_revenue_range: revenue || null,
        monthly_income_range: income || null,
        primary_income_source: primaryIncome || null,
        secondary_income_source: secondaryIncome || null,
        occupations,
        products,
        goals,
        assets,
        notifications: { channels, topics },
        permissions,
      },
      { onConflict: "user_id" },
    );

    setBusy(false);
    if (pErr || bErr) {
      setError((pErr ?? bErr)!.message);
      return;
    }
    navigate({ to: "/dashboard", replace: true });
  }

  if (loading) {
    return (
      <main className="grid min-h-[60dvh] place-items-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </main>
    );
  }

  const progress = Math.round((step / STEPS.length) * 100);
  const Current = STEPS[step - 1]!;

  return (
    <main className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" /> Personal setup
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold sm:text-4xl">
            Let&apos;s personalize RuralAI for you
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Step {step} of {STEPS.length} — {Current.title}. You can change all of this later.
          </p>

          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar"
            aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Onboarding progress">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", stiffness: 140, damping: 20 }}
            />
          </div>

          <ol className="mt-4 flex flex-wrap gap-2">
            {STEPS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  aria-label={`Step ${s.id}: ${s.title}`}
                  className={`inline-flex size-9 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    s.id < step
                      ? "bg-success/15 text-success"
                      : s.id === step
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {s.id < step ? <Check className="size-4" /> : <s.icon className="size-4" />}
                </button>
              </li>
            ))}
          </ol>
        </header>

        <div className="surface-card p-5 sm:p-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="space-y-5"
            >
              {step === 1 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Labeled label="Full name">
                    <input className={inputCls} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" />
                  </Labeled>
                  <Labeled label="Phone">
                    <input className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" />
                  </Labeled>
                  <Labeled label="Age">
                    <input className={inputCls} type="number" min={14} max={100} value={age} onChange={(e) => setAge(e.target.value)} placeholder="Optional" />
                  </Labeled>
                  <Labeled label="Gender">
                    <select className={inputCls} value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="">Select</option>
                      {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="Education">
                    <select className={inputCls} value={education} onChange={(e) => setEducation(e.target.value)}>
                      <option value="">Select</option>
                      {EDUCATION_LEVELS.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="State">
                    <select className={inputCls} value={state} onChange={(e) => setState(e.target.value)}>
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="District">
                    <input className={inputCls} value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" />
                  </Labeled>
                  <Labeled label="Village / town">
                    <input className={inputCls} value={village} onChange={(e) => setVillage(e.target.value)} placeholder="Village or town" />
                  </Labeled>
                </div>
              ) : null}

              {step === 2 ? (
                <>
                  <p className="text-sm text-muted-foreground">Pick everything you do — you can choose more than one.</p>
                  <div className="flex flex-wrap gap-2">
                    {OCCUPATIONS.map((o) => (
                      <button key={o} type="button" className={chip(occupations.includes(o))}
                        onClick={() => toggle(occupations, setOccupations, o)}>
                        {occupations.includes(o) ? <Check className="size-4" /> : null}
                        {o}
                      </button>
                    ))}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Labeled label="Years of experience">
                      <input className={inputCls} type="number" min={0} max={80} value={experience} onChange={(e) => setExperience(e.target.value)} />
                    </Labeled>
                    <Labeled label="Primary income source">
                      <input className={inputCls} value={primaryIncome} onChange={(e) => setPrimaryIncome(e.target.value)} placeholder="e.g. Wheat farming" />
                    </Labeled>
                    <Labeled label="Secondary income source">
                      <input className={inputCls} value={secondaryIncome} onChange={(e) => setSecondaryIncome(e.target.value)} placeholder="Optional" />
                    </Labeled>
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Labeled label="Business name">
                    <input className={inputCls} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Optional" />
                  </Labeled>
                  <Labeled label="Business type">
                    <select className={inputCls} value={businessType} onChange={(e) => setBusinessType(e.target.value)}>
                      <option value="">Select</option>
                      {BUSINESS_TYPES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="Business size">
                    <select className={inputCls} value={businessSize} onChange={(e) => setBusinessSize(e.target.value)}>
                      <option value="">Select</option>
                      {BUSINESS_SIZES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="Years in business">
                    <input className={inputCls} type="number" min={0} max={80} value={years} onChange={(e) => setYears(e.target.value)} />
                  </Labeled>
                  <Labeled label="Number of workers">
                    <input className={inputCls} type="number" min={0} max={500} value={workers} onChange={(e) => setWorkers(e.target.value)} />
                  </Labeled>
                  <Labeled label="Annual revenue">
                    <select className={inputCls} value={revenue} onChange={(e) => setRevenue(e.target.value)}>
                      <option value="">Select</option>
                      {REVENUE_RANGES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                  <Labeled label="Monthly income">
                    <select className={inputCls} value={income} onChange={(e) => setIncome(e.target.value)}>
                      <option value="">Select</option>
                      {INCOME_RANGES.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </Labeled>
                </div>
              ) : null}

              {step === 4 ? (
                assetGroups.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No asset questions for your selection — continue to the next step.
                  </p>
                ) : (
                  <div className="space-y-6">
                    {assetGroups.map((g) => (
                      <section key={g.id}>
                        <h2 className="font-display text-lg font-semibold">{g.title}</h2>
                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                          {g.fields.map((f) => (
                            <div key={f.key}>
                              {f.type === "toggle" ? (
                                <label className="flex min-h-11 items-center gap-2.5 rounded-xl border border-border bg-card px-3 text-sm">
                                  <input
                                    type="checkbox"
                                    className="size-4 rounded border-input accent-[oklch(0.42_0.09_148)]"
                                    checked={Boolean(assets[f.key])}
                                    onChange={(e) => setAssets((a) => ({ ...a, [f.key]: e.target.checked }))}
                                  />
                                  {f.label}
                                </label>
                              ) : (
                                <Labeled label={f.label}>
                                  {f.type === "select" ? (
                                    <select
                                      className={inputCls}
                                      value={String(assets[f.key] ?? "")}
                                      onChange={(e) => setAssets((a) => ({ ...a, [f.key]: e.target.value }))}
                                    >
                                      <option value="">Select</option>
                                      {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                                    </select>
                                  ) : (
                                    <input
                                      className={inputCls}
                                      type={f.type === "number" ? "number" : "text"}
                                      value={String(assets[f.key] ?? "")}
                                      onChange={(e) =>
                                        setAssets((a) => ({
                                          ...a,
                                          [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value,
                                        }))
                                      }
                                    />
                                  )}
                                </Labeled>
                              )}
                            </div>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                )
              ) : null}

              {step === 5 ? (
                <div className="space-y-5">
                  <p className="text-sm text-muted-foreground">
                    Choose what you produce or sell. Your dashboard forecasts these first.
                  </p>
                  {PRODUCT_GROUPS.map((g) => (
                    <section key={g.group}>
                      <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{g.group}</h2>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {g.items.map((item) => (
                          <button key={item} type="button" className={chip(products.includes(item))}
                            onClick={() => toggle(products, setProducts, item)}>
                            {item}
                          </button>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}

              {step === 6 ? (
                <>
                  <p className="text-sm text-muted-foreground">What should RuralAI help you achieve?</p>
                  <div className="flex flex-wrap gap-2">
                    {GOALS.map((g) => (
                      <button key={g} type="button" className={chip(goals.includes(g))}
                        onClick={() => toggle(goals, setGoals, g)}>
                        {goals.includes(g) ? <Check className="size-4" /> : null}
                        {g}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}

              {step === 7 ? (
                <div className="space-y-5">
                  <section>
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">How should we reach you?</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {NOTIFICATION_CHANNELS.map((c) => (
                        <button key={c} type="button" className={chip(channels.includes(c))}
                          onClick={() => toggle(channels, setChannels, c)}>{c}</button>
                      ))}
                    </div>
                  </section>
                  <section>
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">What alerts do you want?</h2>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {NOTIFICATION_TOPICS.map((c) => (
                        <button key={c} type="button" className={chip(topics.includes(c))}
                          onClick={() => toggle(topics, setTopics, c)}>{c}</button>
                      ))}
                    </div>
                  </section>
                </div>
              ) : null}

              {step === 8 ? (
                <div className="space-y-3">
                  {PERMISSIONS.map((p) => (
                    <label key={p.key} className="flex items-start gap-3 rounded-xl border border-border bg-card p-4">
                      <input
                        type="checkbox"
                        className="mt-0.5 size-4 rounded border-input accent-[oklch(0.42_0.09_148)]"
                        checked={Boolean(permissions[p.key])}
                        onChange={(e) => setPermissions((s) => ({ ...s, [p.key]: e.target.checked }))}
                      />
                      <span>
                        <span className="block text-sm font-semibold">{p.label}</span>
                        <span className="block text-sm text-muted-foreground">{p.body}</span>
                      </span>
                    </label>
                  ))}
                  <p className="text-xs text-muted-foreground">
                    Privacy agreement and terms of service are required to finish setup.
                  </p>
                </div>
              ) : null}
            </motion.div>
          </AnimatePresence>

          {error ? (
            <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-input px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-40"
            >
              <ArrowLeft className="size-4" /> Back
            </button>

            {step < STEPS.length ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canContinue()}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-50"
              >
                Continue <ArrowRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                disabled={!canContinue() || busy}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-50"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                Finish setup
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
