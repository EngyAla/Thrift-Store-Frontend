import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AlertIcon, CheckIcon } from "./icons";

type AlertTone = "info" | "success" | "error" | "warning";

const TONES: Record<AlertTone, { shell: string; icon: ReactNode }> = {
  info: { shell: "bg-sand-soft text-forest", icon: null },
  success: { shell: "bg-sage text-forest", icon: <CheckIcon className="h-4 w-4" /> },
  warning: { shell: "bg-sand text-forest", icon: <AlertIcon className="h-4 w-4" /> },
  error: { shell: "border border-rust/30 bg-white text-rust", icon: <AlertIcon className="h-4 w-4" /> },
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const config = TONES[tone];
  return (
    <div className={cn("rounded-xl px-5 py-4", config.shell, className)} role={tone === "error" ? "alert" : "status"}>
      <div className="flex items-start gap-2.5">
        {config.icon ? <span className="mt-0.5 shrink-0">{config.icon}</span> : null}
        <div className="min-w-0">
          {title ? <p className="text-sm font-semibold">{title}</p> : null}
          {children ? <div className={cn("text-sm", title ? "mt-1" : undefined, tone === "error" ? "text-rust/90" : "text-forest/80")}>{children}</div> : null}
        </div>
      </div>
    </div>
  );
}
