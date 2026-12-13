"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="container-page flex h-20 items-center">
        <span className="text-[22px] font-semibold tracking-tight text-forest">ReValuate</span>
      </div>

      <main className="container-page flex flex-1 flex-col justify-center pb-24 pt-10">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="display-title mt-4 max-w-2xl text-[38px] sm:text-[52px]">A stitch came loose.</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          The page could not finish loading. Try again — if it keeps happening, come back in a few minutes.
        </p>
        {error.digest ? <p className="mt-3 text-xs text-muted">Reference: {error.digest}</p> : null}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button onClick={reset}>Try again</Button>
          <Link href="/" className={buttonStyles({ variant: "secondary" })}>
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}