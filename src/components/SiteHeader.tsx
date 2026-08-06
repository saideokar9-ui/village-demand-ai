import { Link } from "@tanstack/react-router";
import { Home } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { SECTORS } from "@/lib/sectors";
import { useI18n } from "@/lib/i18n";
import logoAsset from "@/assets/aplus-tech-logo.png.asset.json";

export function SiteHeader() {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[oklch(0.32_0.06_140)]/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 px-3 py-2.5 sm:px-6 sm:py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <img
            src={logoAsset.url}
            alt="A+ Tech Sai — Kopargaon Enterprise Solutions logo"
            width={40}
            height={40}
            className="size-9 rounded-full border border-white/40 object-cover shadow-md sm:size-10"
          />
          <span className="hidden font-display text-lg font-semibold text-primary-foreground sm:inline">
            GramForecast
          </span>
        </Link>

        <nav className="no-scrollbar mx-1 flex flex-1 items-center gap-1 overflow-x-auto">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            activeProps={{ className: "bg-white/20 text-primary-foreground" }}
            inactiveProps={{ className: "text-primary-foreground/75 hover:bg-white/10" }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm"
          >
            <Home className="size-4" />
            <span className="hidden sm:inline">{t("nav.home")}</span>
          </Link>
          {SECTORS.map((s) => (
            <Link
              key={s.slug}
              to={s.path}
              activeProps={{ className: "bg-white/20 text-primary-foreground" }}
              inactiveProps={{ className: "text-primary-foreground/75 hover:bg-white/10" }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm"
            >
              <s.icon className="size-4" />
              {t(`nav.${s.slug}`)}
            </Link>
          ))}
        </nav>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
