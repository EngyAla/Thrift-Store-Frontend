"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CloseIcon, MenuIcon } from "@/components/ui/icons";
import { useSession } from "./session-provider";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/sustainability", label: "Sustainability" },
];

export function SiteNavbar() {
  const { status, user } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="relative z-30">
      <div className="container-page flex h-20 items-center justify-between gap-6">
        <Link href="/" className="text-[22px] font-semibold tracking-tight text-forest">
          ReValuate
        </Link>

        <nav className="hidden items-center gap-9 text-sm text-ink md:flex" aria-label="Main">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-forest">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-6 text-sm md:flex">
          {status === "authenticated" && user ? (
            <>
              <Link href="/dashboard" className="font-medium text-forest transition-colors hover:text-forest-deep">
                Dashboard
              </Link>
              <Link
                href="/account"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-xs font-semibold text-forest"
                aria-label="Your account"
              >
                {user.fullName.slice(0, 1).toUpperCase()}
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-ink transition-colors hover:text-forest">
                Login
              </Link>
              <Link href="/signup" className="text-ink transition-colors hover:text-forest">
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line-strong/60 text-forest md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="animate-menu-in absolute inset-x-0 top-20 border-t border-line bg-cream px-5 pb-6 pt-2 shadow-sm md:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-line/70 py-3.5 text-[15px] text-ink transition-colors hover:text-forest"
              >
                {link.label}
              </Link>
            ))}
            {status === "authenticated" ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="border-b border-line/70 py-3.5 text-[15px] font-medium text-forest"
                >
                  Dashboard
                </Link>
                <Link href="/account" onClick={() => setOpen(false)} className="py-3.5 text-[15px] text-ink">
                  Profile
                </Link>
              </>
            ) : (
              <div className="flex gap-3 pt-5">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-forest px-4 py-2.5 text-center text-sm text-forest"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-forest px-4 py-2.5 text-center text-sm text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
