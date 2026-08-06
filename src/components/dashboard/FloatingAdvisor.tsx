import { useState } from "react";
import { MessageCircle, X, Sparkles } from "lucide-react";
import { AiAdvisor } from "./AiAdvisor";
import { useI18n } from "@/lib/i18n";

export function FloatingAdvisor({ summary }: { summary: string | null }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open ? (
        <div className="w-[min(92vw,24rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <div className="max-h-[70vh] overflow-y-auto">
            {summary ? (
              <AiAdvisor summary={summary} />
            ) : (
              <div className="p-6 text-center">
                <span className="mx-auto inline-flex size-11 items-center justify-center rounded-full gradient-harvest text-accent-foreground">
                  <Sparkles className="size-5" />
                </span>
                <h2 className="mt-3 text-base font-semibold">{t("ai.title")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t("ai.empty")}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t("ai.close") : t("ai.open")}
        className="inline-flex size-14 items-center justify-center rounded-full gradient-harvest text-accent-foreground shadow-xl ring-4 ring-background transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </button>
    </div>
  );
}
