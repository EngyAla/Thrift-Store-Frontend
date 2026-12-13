import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
  display = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  display?: boolean;
}) {
  return (
    <header className={cn("pt-8 sm:pt-12", className)}>
      {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <h1
            className={cn(
              display ? "display-title text-[40px] sm:text-[56px]" : "app-title text-[30px] sm:text-[38px]",
            )}
          >
            {title}
          </h1>
          {description ? (
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
      </div>
    </header>
  );
}
