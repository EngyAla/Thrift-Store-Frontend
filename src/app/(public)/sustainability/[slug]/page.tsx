import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ARTICLES, findArticle } from "@/features/sustainability/content";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) return { title: "Article not found" };
  return { title: article.title, description: article.summary };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();

  const others = ARTICLES.filter((item) => item.slug !== article.slug);

  return (
    <div className="container-page pb-16 pt-8 sm:pt-12">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/" className="transition-colors hover:text-forest">
          Home
        </Link>
        <span className="px-1.5">/</span>
        <Link href="/sustainability" className="transition-colors hover:text-forest">
          Circular solutions
        </Link>
        <span className="px-1.5">/</span>
        <span className="text-ink">{article.title}</span>
      </nav>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <h1 className="display-title text-[40px] sm:text-[56px]">{article.headline}</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">{article.intro}</p>
          <a
            href="#provider"
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-6 text-sm text-white transition-colors hover:bg-forest-deep"
          >
            Explore sample provider
            <ArrowRightIcon className="h-4 w-4" />
          </a>
        </div>
        <div className="relative aspect-[16/11] overflow-hidden rounded-xl bg-cream-deep">
          <Image
            src={article.image}
            alt={article.imageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 92vw"
            className="object-cover"
          />
        </div>
      </div>

      <section className="mt-12 sm:mt-16">
        <h2 className="app-title text-[26px] sm:text-[32px]">A practical place to start.</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {article.steps.map((step, index) => (
            <li key={step} className="card-surface p-6">
              <p className="text-xs font-semibold text-rust">{String(index + 1).padStart(2, "0")}</p>
              <p className="mt-4 text-[15px] leading-relaxed text-ink">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="provider" className="mt-12 scroll-mt-24 sm:mt-16">
        <h2 className="app-title text-[26px] sm:text-[32px]">A local connection, thoughtfully checked.</h2>
        <div className="mt-6 rounded-xl bg-sand px-6 py-8 sm:px-10 sm:py-10">
          <h3 className="text-xl font-semibold text-forest">{article.provider.name}</h3>
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-forest/60">
            {article.provider.note}
          </p>
          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-forest/80">{article.provider.guidance}</p>
          <Link
            href="/sustainability"
            className="mt-6 inline-flex h-10 items-center rounded-lg border border-forest bg-white px-5 text-sm text-forest transition-colors hover:bg-cream-deep"
          >
            View sample guidance
          </Link>
        </div>
      </section>

      <section className="mt-12 sm:mt-16">
        <h2 className="app-title text-[22px]">Other ways to keep clothes moving</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {others.map((item) => (
            <Link
              key={item.slug}
              href={`/sustainability/${item.slug}`}
              className="card-surface flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-cream-deep"
            >
              <span className="text-sm font-medium text-forest">{item.title}</span>
              <ArrowRightIcon className="h-4 w-4 text-muted" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
