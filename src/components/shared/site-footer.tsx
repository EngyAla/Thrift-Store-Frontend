import Link from "next/link";

const LINKS = [
  { href: "/products", label: "Products" },
  { href: "/how-it-works", label: "Evaluate" },
  { href: "/sustainability", label: "Sustainability" },
  { href: "/account", label: "Profile" },
  { href: "https://instagram.com", label: "Instagram", external: true },
  { href: "mailto:hello@revaluate.example", label: "Contact & help", external: true },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-white">
      <div className="container-page py-12 sm:py-14">
        <p className="text-[22px] font-semibold tracking-tight">ReValuate</p>
        <p className="mt-5 text-[15px] text-white/85">Good clothes deserve another chapter.</p>

        <nav className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[13px] text-white/85" aria-label="Footer">
          {LINKS.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                className="transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ) : (
              <Link key={link.label} href={link.href} className="transition-colors hover:text-white">
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <p className="mt-10 text-[11px] tracking-[0.02em] text-white/55">
          © 2026 ReValuate · Egypt · Privacy · Terms · Illustrative prototype
        </p>
      </div>
    </footer>
  );
}
