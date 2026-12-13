"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSession } from "@/components/shared/session-provider";
import { LogOutIcon } from "@/components/ui/icons";

const LINKS = [
  { href: "/account", label: "Overview" },
  { href: "/predictions", label: "Prediction History" },
  { href: "/my-products", label: "My Products" },
  { href: "/account/settings", label: "Account settings" },
];

/** Sidebar shared by the account screens; scrolls horizontally on small screens. */
export function AccountNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useSession();

  const onSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <nav aria-label="Account" className="-mx-1 flex gap-1 overflow-x-auto pb-2 lg:sticky lg:top-6 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:pb-0">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "shrink-0 rounded-lg px-3 py-2 text-sm transition-colors lg:rounded-none lg:px-0 lg:py-2.5",
            pathname === link.href ? "font-medium text-forest" : "text-muted hover:text-forest",
          )}
        >
          {link.label}
        </Link>
      ))}
      <button
        type="button"
        onClick={onSignOut}
        className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:text-forest lg:mt-4 lg:rounded-none lg:px-0"
      >
        <LogOutIcon className="h-3.5 w-3.5" />
        Logout
      </button>
    </nav>
  );
}