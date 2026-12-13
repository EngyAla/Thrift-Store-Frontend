"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "./session-provider";
import { PageLoader } from "@/components/ui/skeleton";

/** Keeps signed-out visitors out of the app shell. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "anonymous") {
      const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
  }, [status, pathname, router]);

  if (status !== "authenticated") {
    return <PageLoader label={status === "loading" ? "Loading your session" : "Redirecting to sign in"} />;
  }

  return <>{children}</>;
}
