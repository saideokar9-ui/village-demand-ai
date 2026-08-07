import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { RuralAiLogo } from "@/components/RuralAiLogo";
import { INDIAN_STATES } from "@/lib/onboarding-options";
import { useAuth } from "@/lib/auth";

const searchSchema = z.object({
  mode: z.enum(["login", "signup", "forgot"]).catch("login"),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Sign in to RuralAI — AI Demand Intelligence for Rural Businesses" },
      {
        name: "description",
        content:
          "Create your free RuralAI account or sign in to get daily AI demand predictions, price signals and profit plans for your rural business.",
      },
      { property: "og:title", content: "Sign in to RuralAI" },
      {
        property: "og:description",
        content: "Free AI demand intelligence for farmers, dairies, fisheries and village enterprises.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    email: z.string().trim().email("Enter a valid email").max(255),
    phone: z.string().trim().regex(/^[0-9+\-\s]{8,15}$/, "Enter a valid phone number"),
    password: z.string().min(8, "Use at least 8 characters").max(72),
    confirm: z.string(),
    country: z.string().trim().min(2, "Country is required"),
    state: z.string().trim().min(2, "State is required"),
    district: z.string().trim().min(2, "District is required"),
    village: z.string().trim().min(2, "Village or town is required"),
    terms: z.literal(true, { errorMap: () => ({ message: "Please accept the terms" }) }),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

function strengthOf(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

const STRENGTH_LABEL = ["Very weak", "Weak", "Fair", "Strong", "Very strong"];
const STRENGTH_CLASS = ["bg-destructive", "bg-destructive", "bg-warning", "bg-success", "bg-success"];

function Field({
  icon: Icon,
  error,
  children,
}: {
  icon: React.ElementType;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-input bg-card py-2.5 pl-9 pr-3 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard", replace: true });
  }, [user, loading, navigate]);

  return (
    <main className="relative min-h-[calc(100dvh-64px)] overflow-hidden px-4 py-10 sm:px-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 15% 0%, oklch(0.42 0.09 148 / 0.14), transparent 70%), radial-gradient(50% 45% at 90% 10%, oklch(0.63 0.15 46 / 0.14), transparent 70%)",
        }}
      />
      <div className="mx-auto w-full max-w-lg">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex" aria-label="RuralAI home">
            <RuralAiLogo tone="dark" size={44} />
          </Link>
          <h1 className="mt-4 font-display text-3xl font-semibold">
            {mode === "signup"
              ? "Create your free account"
              : mode === "forgot"
                ? "Reset your password"
                : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            AI Demand Intelligence for Rural Businesses
          </p>
        </div>

        <div className="surface-card p-5 sm:p-7">
          {mode === "signup" ? <SignupForm /> : mode === "forgot" ? <ForgotForm /> : <LoginForm />}
        </div>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <Link to="/auth" search={{ mode: "login" }} className="font-semibold text-primary hover:underline">
                Log in
              </Link>
            </>
          ) : (
            <>
              New to RuralAI?{" "}
              <Link to="/auth" search={{ mode: "signup" }} className="font-semibold text-primary hover:underline">
                Create a free account
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}

function LoginForm() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = z
      .object({ email: z.string().trim().email("Enter a valid email"), password: z.string().min(1, "Enter your password") })
      .safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]!.message);
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setBusy(false);
    if (err) {
      setError(
        err.message.toLowerCase().includes("invalid")
          ? "Email or password is incorrect."
          : err.message,
      );
      return;
    }
    navigate({ to: "/dashboard", replace: true });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field icon={Mail}>
        <input
          className={inputCls}
          type="email"
          autoComplete="email"
          placeholder="Email address"
          aria-label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Field icon={Lock}>
        <input
          className={`${inputCls} pr-11`}
          type={show ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Password"
          aria-label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </Field>

      <div className="flex items-center justify-between text-sm">
        <label className="inline-flex items-center gap-2 text-muted-foreground">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-4 rounded border-input accent-[oklch(0.42_0.09_148)]"
          />
          Remember me
        </label>
        <Link to="/auth" search={{ mode: "forgot" }} className="font-semibold text-primary hover:underline">
          Forgot password?
        </Link>
      </div>

      {error ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Log in
      </button>

      <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" /> Encrypted session, protected routes
      </p>
    </form>
  );
}

function SignupForm() {
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    country: "India",
    state: "",
    district: "",
    village: "",
    terms: false,
  });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<null | "verify" | "signedin">(null);
  const navigate = useNavigate();
  const strength = useMemo(() => strengthOf(values.password), [values.password]);

  function set<K extends keyof typeof values>(key: K, v: (typeof values)[K]) {
    setValues((s) => ({ ...s, [key]: v }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = signupSchema.safeParse(values);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] = issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: parsed.data.fullName, phone: parsed.data.phone },
      },
    });
    setBusy(false);

    if (error) {
      const msg = error.message.toLowerCase();
      setErrors({
        email: msg.includes("already") || msg.includes("registered")
          ? "This email is already registered. Try logging in."
          : error.message,
      });
      return;
    }

    if (data.session) {
      await supabase.from("profiles").update({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        country: parsed.data.country,
        state: parsed.data.state,
        district: parsed.data.district,
        village: parsed.data.village,
      }).eq("id", data.session.user.id);
      setDone("signedin");
      navigate({ to: "/onboarding", replace: true });
      return;
    }
    setDone("verify");
  }

  if (done === "verify") {
    return (
      <div className="py-6 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-8" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold">Check your email</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We sent a verification link to <span className="font-medium text-foreground">{values.email}</span>.
          Confirm it and your personalized onboarding will start.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field icon={User} error={errors["fullName"]}>
        <input className={inputCls} placeholder="Full name" aria-label="Full name" autoComplete="name"
          value={values.fullName} onChange={(e) => set("fullName", e.target.value)} />
      </Field>
      <Field icon={Mail} error={errors["email"]}>
        <input className={inputCls} type="email" placeholder="Email address" aria-label="Email address" autoComplete="email"
          value={values.email} onChange={(e) => set("email", e.target.value)} />
      </Field>
      <Field icon={Phone} error={errors["phone"]}>
        <input className={inputCls} placeholder="Phone number" aria-label="Phone number" autoComplete="tel"
          value={values.phone} onChange={(e) => set("phone", e.target.value)} />
      </Field>

      <Field icon={Lock} error={errors["password"]}>
        <input className={`${inputCls} pr-11`} type={show ? "text" : "password"} placeholder="Password"
          aria-label="Password" autoComplete="new-password"
          value={values.password} onChange={(e) => set("password", e.target.value)} />
        <button type="button" onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </Field>

      {values.password ? (
        <div>
          <div className="flex gap-1.5" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? STRENGTH_CLASS[strength] : "bg-muted"}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Password strength: <span className="font-medium text-foreground">{STRENGTH_LABEL[strength]}</span>
          </p>
        </div>
      ) : null}

      <Field icon={Lock} error={errors["confirm"]}>
        <input className={inputCls} type={show ? "text" : "password"} placeholder="Confirm password"
          aria-label="Confirm password" autoComplete="new-password"
          value={values.confirm} onChange={(e) => set("confirm", e.target.value)} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field icon={MapPin} error={errors["country"]}>
          <input className={inputCls} placeholder="Country" aria-label="Country"
            value={values.country} onChange={(e) => set("country", e.target.value)} />
        </Field>
        <Field icon={MapPin} error={errors["state"]}>
          <select className={`${inputCls} appearance-none`} aria-label="State"
            value={values.state} onChange={(e) => set("state", e.target.value)}>
            <option value="">Select state</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field icon={MapPin} error={errors["district"]}>
          <input className={inputCls} placeholder="District" aria-label="District"
            value={values.district} onChange={(e) => set("district", e.target.value)} />
        </Field>
        <Field icon={MapPin} error={errors["village"]}>
          <input className={inputCls} placeholder="Village / town" aria-label="Village or town"
            value={values.village} onChange={(e) => set("village", e.target.value)} />
        </Field>
      </div>

      <label className="flex items-start gap-2.5 text-sm text-muted-foreground">
        <input type="checkbox" checked={values.terms} onChange={(e) => set("terms", e.target.checked)}
          className="mt-0.5 size-4 rounded border-input accent-[oklch(0.42_0.09_148)]" />
        <span>
          I accept the RuralAI <span className="font-medium text-foreground">Terms of Service</span> and{" "}
          <span className="font-medium text-foreground">Privacy Policy</span>.
        </span>
      </label>
      {errors["terms"] ? <p className="text-xs font-medium text-destructive">{errors["terms"]}</p> : null}

      <button type="submit" disabled={busy}
        className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60">
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Create free account
      </button>
    </form>
  );
}

function ForgotForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = z.string().trim().email().safeParse(email);
    if (!parsed.success) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <div className="py-6 text-center">
        <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-8" />
        </span>
        <h2 className="mt-4 font-display text-xl font-semibold">Reset link sent</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          If an account exists for {email}, a password reset link is on its way.
        </p>
        <Link to="/auth" search={{ mode: "login" }} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" /> Back to login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enter your email and we&apos;ll send you a secure link to set a new password.
      </p>
      <Field icon={Mail}>
        <input className={inputCls} type="email" placeholder="Email address" aria-label="Email address"
          value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      {error ? (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">{error}</p>
      ) : null}
      <button type="submit" disabled={busy}
        className="inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60">
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Send reset link
      </button>
      <Link to="/auth" search={{ mode: "login" }} className="flex items-center justify-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" /> Back to login
      </Link>
    </form>
  );
}
