import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ARTICLES } from "@/features/sustainability/content";

export const metadata: Metadata = {
  title: "Sustainability",
  description:
    "Four thoughtful ways to keep clothing in use: resell, repair, recycle or donate, with practical steps for each.",
};

export default function SustainabilityPage() {
  return (
    <div className="container-page pb-16 pt-10 sm:pt-16">
      <p className="eyebrow">Circular by choice</p>
      <h1 className="display-title mt-5 max-w-4xl text-[40px] sm:text-[60px]">Every piece has possibilities.</h1>
      <p className="mt-6 max-w-3xl text-[15px] leading-relaxed text-muted">
        A loose stitch is not the end of a story. Find a thoughtful way to keep your clothes in use, or give their
        materials another purpose.
      </p>

      <div className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2">
        {ARTICLES.map((article) => (
          <article key={article.slug} className="card-surface overflow-hidden">
            <div className="relative aspect-[16/10] bg-cream-deep">
              <Image
                src={article.image}
                alt={article.imageAlt}
                fill
                sizes="(min-width: 768px) 45vw, 92vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <h2 className="app-title text-[26px] sm:text-[30px]">{article.title}</h2>
              <p className="mt-3 text-[15px] text-ink">{article.tagline}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{article.summary}</p>
              <Link
                href={`/sustainability/${article.slug}`}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-5 text-sm text-white transition-colors hover:bg-forest-deep"
              >
                Explore {article.title.toLowerCase()}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-xl bg-sand px-6 py-8 sm:px-10 sm:py-10">
        <h2 className="app-title text-[24px] sm:text-[30px]">Better decisions begin with honest information.</h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-forest/80">
          Prioritise reuse and repair where practical. Check each provider&apos;s accepted items and collection rules
          before making a journey — the sample services on these pages are illustrative only.
        </p>
      </div>
    </div>
  );
}
