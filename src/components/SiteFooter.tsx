import { Sparkles, Phone, MessageCircle } from "lucide-react";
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
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:+919420818269"
            className="glass-panel inline-flex min-h-10 items-center gap-2 px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            <Phone className="size-4" /> {t("contact.helpline")}: +91 94208 18269
          </a>
          <a
            href="https://wa.me/919420818269"
            target="_blank"
            rel="noreferrer"
            className="glass-panel inline-flex min-h-10 items-center gap-2 px-5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            <MessageCircle className="size-4" /> {t("contact.whatsapp")}
          </a>
        </div>

        <p className="mt-6 text-xs text-primary-foreground/60">
          {t("foot.rights", { y: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
