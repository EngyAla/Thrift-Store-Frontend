import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("py-14 sm:py-20", className)}>
      <div className="max-w-xl">
        {eyebrow ? <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{eyebrow}</p> : null}
        <h2 className="text-xl font-semibold tracking-tight text-forest">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p> : null}
        {action ? <div className="mt-7">{action}</div> : null}
      </div>
    </div>
  );
}
