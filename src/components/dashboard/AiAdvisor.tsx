import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateDemandInsights } from "@/lib/insights.functions";
import { useI18n } from "@/lib/i18n";

export function AiAdvisor({ summary }: { summary: string }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState("");
  const run = useServerFn(generateDemandInsights);

  const mutation = useMutation({
    mutationFn: (q: string) => run({ data: { summary, question: q } }),
  });

  const bullets =
    mutation.data?.text
      .split("\n")
      .map((line) => line.replace(/^[-*•]\s*/, "").trim())
      .filter(Boolean) ?? [];

  return (
    <div className="surface-card overflow-hidden">
      <div className="gradient-field px-5 py-4">
        <div className="flex items-center gap-2 text-primary-foreground">
          <Sparkles className="size-4" />
          <h2 className="text-lg font-semibold text-primary-foreground">{t("ai.title")}</h2>
        </div>
        <p className="mt-1 text-sm text-primary-foreground/80">
          {t("ai.sub")}
        </p>
      </div>
      <div className="space-y-3 p-5">
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("ai.placeholder")}
          rows={3}
          className="resize-none"
        />

        <Button
          onClick={() => mutation.mutate(question)}
          disabled={mutation.isPending}
          className="w-full"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" /> {t("ai.thinking")}
            </>
          ) : (
            <>
              <Sparkles className="size-4" /> {t("ai.cta")}
            </>
          )}
        </Button>

        {mutation.isError ? (
          <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {(mutation.error as Error).message}
          </p>
        ) : null}

        {bullets.length > 0 ? (
          <ul className="space-y-2 pt-1">
            {bullets.map((b, i) => (
              <li key={i} className="flex gap-2 rounded-lg bg-secondary/50 px-3 py-2 text-sm">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
