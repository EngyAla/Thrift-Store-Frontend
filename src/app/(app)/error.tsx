"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "@/components/ui/button";

/** Error boundary inside the signed-in shell, so navigation stays available. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page pb-16">
      <div className="max-w-xl pt-16 sm:pt-24">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="app-title mt-4 text-[30px] sm:text-[38px]">This screen did not load.</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Your data is safe. Retry the page, or head back to the dashboard and try a different route.
        </p>
        {error.digest ? <p className="mt-3 text-xs text-muted">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button onClick={reset}>Try again</Button>
          <LinkButton href="/dashboard" variant="secondary">
            Back to Dashboard
          </LinkButton>
        </div>
      </div>
    </div>
  );
}