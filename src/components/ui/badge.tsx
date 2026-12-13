import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone = "sand" | "forest" | "sage" | "outline" | "rust" | "muted";

const TONES: Record<BadgeTone, string> = {
  sand: "bg-sand text-forest",
  forest: "bg-forest text-white",
  sage: "bg-sage text-forest",
  outline: "border border-line-strong text-ink",
  rust: "bg-rust/12 text-rust",
  muted: "bg-cream-deep text-muted",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({ tone = "sand", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/** Maps API usage outcomes to the badge tones used in the designs. */
export function usageTone(usage: string): BadgeTone {
  switch (usage) {
    case "REUSE":
      return "forest";
    case "EXPORT":
      return "sand";
    case "RECYCLE":
      return "sage";
    default:
      return "muted";
  }
}
