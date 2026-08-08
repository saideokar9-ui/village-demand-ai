import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { RuralAiLogo } from "@/components/RuralAiLogo";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { t } = useI18n();

  const SECTIONS = [
    { href: "/#solutions", label: t("nav.solutions") },
    { href: "/#features", label: t("nav.features") },
    { href: "/#pricing", label: t("nav.pricing") },
    { href: "/#contact", label: t("nav.contact") },
  ];

  const rawName =
    (user?.user_metadata?.["full_name"] as string | undefined) ??
    user?.email?.split("@")[0] ??
    "";
  const firstName = rawName.trim().split(" ")[0] ?? "";
  const greeting = firstName
    ? firstName.charAt(0).toUpperCase() + firstName.slice(1)
    : "";
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onLanding = pathname === "/";

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="shrink-0" aria-label="RuralAI home">
          <RuralAiLogo tone="dark" />
        </Link>

        <nav className="ml-4 hidden flex-1 items-center gap-1 lg:flex">
          {SECTIONS.map((s) => (
            <a
              key={s.href}
              href={s.href}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {s.label}
            </a>
          ))}
          {!onLanding ? (
            <Link
              to="/farming"
              className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              Demo
            </Link>
          ) : null}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher />
          {user ? (
            <>
              {greeting ? (
                <span className="hidden items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-sm font-semibold text-foreground sm:inline-flex">
                  <span className="grid size-6 place-items-center rounded-full gradient-harvest text-[11px] font-bold text-accent-foreground">
                    {greeting.charAt(0)}
                  </span>
                  {t("greet.hi", { name: greeting })}
                </span>
              ) : null}
              <Link
              to="/dashboard"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:scale-[1.02]"
            >
              <LayoutDashboard className="size-4" /> {t("nav.dashboard")}
            </Link>
            </>
          ) : (
            <>
              <Link
                to="/auth"
                search={{ mode: "login" }}
                className="hidden min-h-9 items-center rounded-full px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary sm:inline-flex"
              >
                Login
              </Link>
              <Link
                to="/auth"
                search={{ mode: "signup" }}
                className="inline-flex min-h-9 items-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:scale-[1.02]"
              >
                Sign Up
              </Link>
            </>
          )}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex size-9 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <div className="flex flex-col">
            {SECTIONS.map((s) => (
              <a
                key={s.href}
                href={s.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {s.label}
              </a>
            ))}
            <Link
              to="/farming"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
            >
              Explore Demo
            </Link>
            {!user ? (
              <Link
                to="/auth"
                search={{ mode: "login" }}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Login
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
