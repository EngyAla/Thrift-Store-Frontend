import Link from "next/link";
import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <div className="container-page flex h-20 items-center">
        <Link href="/" className="text-[22px] font-semibold tracking-tight text-forest">
          ReValuate
        </Link>
      </div>

      <main className="container-page flex flex-1 flex-col justify-center pb-24 pt-10">
        <p className="eyebrow">404</p>
        <h1 className="display-title mt-4 max-w-2xl text-[42px] sm:text-[60px]">This page has moved on.</h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
          The link may be out of date, or the page never existed. Like the clothes we list, some things are ready for
          their next chapter.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton href="/">Back to home</LinkButton>
          <LinkButton href="/products" variant="secondary">
            Browse products
          </LinkButton>
        </div>
      </main>
    </div>
  );
}