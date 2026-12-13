"use client";

import { cn } from "@/lib/utils";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";

export function Pagination({
  page,
  totalPages,
  onChange,
  className,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (candidate) => totalPages <= 5 || Math.abs(candidate - page) <= 1 || candidate === 1 || candidate === totalPages,
  );

  return (
    <nav className={cn("flex items-center justify-center gap-1 text-sm", className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-cream-deep disabled:opacity-30"
        aria-label="Previous page"
      >
        <ArrowLeftIcon className="h-4 w-4" />
      </button>

      {pages.map((candidate, index) => {
        const previous = pages[index - 1];
        return (
          <span key={candidate} className="flex items-center gap-1">
            {previous && candidate - previous > 1 ? <span className="px-1 text-muted">…</span> : null}
            <button
              type="button"
              onClick={() => onChange(candidate)}
              aria-current={candidate === page ? "page" : undefined}
              className={cn(
                "flex h-9 min-w-9 items-center justify-center rounded-full px-2 transition-colors",
                candidate === page ? "bg-forest text-white" : "text-forest hover:bg-cream-deep",
              )}
            >
              {candidate}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-cream-deep disabled:opacity-30"
        aria-label="Next page"
      >
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </nav>
  );
}
