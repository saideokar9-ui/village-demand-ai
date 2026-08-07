import { Sprout } from "lucide-react";

export function RuralAiLogo({
  size = 36,
  showWord = true,
  tone = "light",
}: {
  size?: number;
  showWord?: boolean;
  tone?: "light" | "dark";
}) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className="relative inline-flex shrink-0 items-center justify-center rounded-full gradient-field text-primary-foreground shadow-[0_6px_18px_-6px_oklch(0.42_0.09_148/0.7)]"
        style={{ width: size, height: size }}
        aria-hidden
      >
        <Sprout style={{ width: size * 0.55, height: size * 0.55 }} />
        <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/30" />
      </span>
      {showWord ? (
        <span
          className={`font-display text-lg font-semibold tracking-tight ${
            tone === "light" ? "text-primary-foreground" : "text-foreground"
          }`}
        >
          Rural<span className="text-accent">AI</span>
        </span>
      ) : null}
    </span>
  );
}
