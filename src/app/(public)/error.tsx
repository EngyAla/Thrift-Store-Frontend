"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "@/components/ui/button";

/** Error boundary for the public site; navbar and footer stay in place. */
export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page pb-20">
      <div className="max-w-xl pt-16 sm:pt-24">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="display-title mt-4 text-[38px] sm:text-[52px]">We lost the thread.</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          This page could not load. Try again, or return to the home page and pick up from there.
        </p>
        {error.digest ? <p className="mt-3 text-xs text-muted">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button onClick={reset}>Try again</Button>
          <LinkButton href="/" variant="secondary">
            Back to home
          </LinkButton>
        </div>
      </div>
    </div>
  );
}