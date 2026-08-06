import { Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import logoAsset from "@/assets/aplus-tech-logo.png.asset.json";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="hero-aurora relative mt-20 overflow-hidden px-4 py-16 text-center sm:px-6">
      <div className="relative z-10 mx-auto max-w-2xl">
        <img
          src={logoAsset.url}
          alt="A+ Tech Sai logo"
          width={80}
          height={80}
          loading="lazy"
          className="mx-auto size-20 rounded-full border border-white/40 object-cover shadow-xl"
        />
        <p className="mt-5 text-xs font-medium uppercase tracking-[0.35em] text-primary-foreground/70">
          {t("foot.accel")}
        </p>
        <div className="glass-panel mx-auto mt-6 inline-flex flex-col items-center gap-1 px-8 py-5">
          <span className="text-[11px] font-medium uppercase tracking-[0.3em] text-primary-foreground/70">
            {t("foot.createdBy")}
          </span>
          <span className="shine-text font-display text-3xl font-semibold sm:text-4xl">
            Sai Deokar
          </span>
          <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-primary-foreground/75">
            <Sparkles className="size-3.5" /> {t("foot.org")}
          </span>
        </div>
        <p className="mt-6 text-xs text-primary-foreground/60">
          {t("foot.rights", { y: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
