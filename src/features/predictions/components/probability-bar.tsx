import { cn } from "@/lib/utils";
import type { PredictionProbability } from "@/types/prediction";

/**
 * Segmented outcome bar from the result screens. The winning class is forest,
 * the other classes stay on sand; probabilities are shown beneath the labels.
 */
export function ProbabilityBar({
  items,
  selected,
}: {
  items: PredictionProbability[];
  selected: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {items.map((item) => {
        const isWinner = item.value === selected;
        return (
          <div
            key={item.value}
            className={cn(
              "rounded-lg px-4 py-3 text-center sm:text-left",
              isWinner ? "bg-forest text-white" : "bg-sand text-forest/70",
            )}
          >
            <p className={cn("truncate text-sm", isWinner ? "font-semibold" : "font-medium")}>{item.label}</p>
            <p className={cn("mt-0.5 text-[11px]", isWinner ? "text-white/70" : "text-forest/50")}>
              {Math.round(item.probability * 100)}% confidence
            </p>
          </div>
        );
      })}
    </div>
  );
}
