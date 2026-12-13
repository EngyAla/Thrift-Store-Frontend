"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { CloseIcon, LogOutIcon, MenuIcon } from "@/components/ui/icons";
import { useSession } from "./session-provider";

const LEFT_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/products", label: "Products" },
  { href: "/products/new", label: "Add Product" },
  { href: "/my-products", label: "My Products" },
];

const RIGHT_LINKS = [
  { href: "/predictions", label: "Prediction History" },
  // The dashboard charts are the analytics view; the anchor avoids two active links.
  { href: "/dashboard#analytics", label: "Analytics" },
  { href: "/account", label: "Profile" },
];

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  if (href === "/products") return pathname === "/products" || /^\/products\/[^/]+$/.test(pathname);
  if (href === "/products/new") return pathname.startsWith("/products/new");
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const onSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  const linkClass = (href: string) =>
    cn(
      "transition-colors hover:text-forest",
      isActive(pathname, href) ? "font-medium text-forest" : "text-ink",
    );

  return (
    <header className="relative z-30">
      <div className="container-page flex h-20 items-center gap-8">
        <Link href="/" className="shrink-0 text-[22px] font-semibold tracking-tight text-forest">
          ReValuate
        </Link>

        <nav className="hidden flex-1 items-center gap-5 text-sm lg:flex xl:gap-7" aria-label="Main">
          {LEFT_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <nav className="ml-auto hidden items-center gap-5 text-sm lg:flex xl:gap-7" aria-label="Account">
          {RIGHT_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg border border-line-strong/60 text-forest lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="animate-menu-in absolute inset-x-0 top-20 border-t border-line bg-cream px-5 pb-6 pt-2 shadow-sm lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {[...LEFT_LINKS, ...RIGHT_LINKS.filter((link) => link.label !== "Analytics")].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "border-b border-line/70 py-3.5 text-[15px] transition-colors hover:text-forest",
                  isActive(pathname, link.href) ? "font-medium text-forest" : "text-ink",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center justify-between pt-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-forest">{user?.fullName ?? "Signed in"}</p>
                <p className="truncate text-xs text-muted">{user?.email}</p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1.5 rounded-lg border border-forest px-3 py-2 text-xs text-forest transition-all duration-200 ease-out hover:bg-cream-deep active:scale-[0.98]"
              >
                <LogOutIcon className="h-3.5 w-3.5" />
                Log out
              </button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
