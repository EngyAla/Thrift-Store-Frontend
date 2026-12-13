import Link from "next/link";
import Image from "next/image";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FeaturedProducts } from "@/features/catalog/components/featured-products";

const TICKER = ["One wardrobe. More possibilities.", "Buy thoughtfully", "Sell confidently", "Keep clothes in use"];

const CATEGORIES = [
  { label: "Denim & jackets", image: "/images/category-denim.jpg", href: "/products?category=Ladies&type=Jacket" },
  { label: "Shirts & essentials", image: "/images/category-shirts.jpg", href: "/products?type=Shirt" },
  { label: "Dresses", image: "/images/category-dress.jpg", href: "/products?type=Dress" },
  { label: "Bags & accessories", image: "/images/category-bag.jpg", href: "/products" },
];

const STEPS = [
  {
    number: "01",
    title: "Show us your piece",
    body: "Upload clear photos and add a few details.",
  },
  {
    number: "02",
    title: "Understand its value",
    body: "Review an illustrative condition and price estimate.",
  },
  {
    number: "03",
    title: "Choose its next chapter",
    body: "Resell it, repair it, donate it or recycle responsibly.",
  },
];

const CIRCULAR = [
  {
    title: "Repair",
    body: "Small fixes. Longer stories.",
    href: "/sustainability/repair",
    image: "/images/article-repair.jpg",
  },
  {
    title: "Donate",
    body: "Pass on something meaningful.",
    href: "/sustainability/donate",
    image: "/images/article-donate.jpg",
  },
  {
    title: "Recycle",
    body: "Make room for new possibilities.",
    href: "/sustainability/recycle",
    image: "/images/article-recycle.jpg",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="container-page grid items-center gap-10 pb-14 pt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-20">
        <div>
          <p className="eyebrow">Pre-loved, remagined.</p>
          <h1 className="display-title mt-5 text-[46px] leading-[1.02] sm:text-[64px] lg:text-[70px]">
            Give Your
            <br />
            Clothes
            <br />
            a New Life.
          </h1>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink/85">
            Discover pieces with a past. Find value in what you own. Make your next fashion choice a little more
            thoughtful.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products/new" className={buttonStyles({ size: "lg" })}>
              Evaluate Your Clothes
            </Link>
            <Link href="/products" className={buttonStyles({ variant: "secondary", size: "lg" })}>
              Explore Marketplace
            </Link>
          </div>
        </div>

        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-cream-deep lg:aspect-[5/6]">
          <Image
            src="/images/hero-shoppers.jpg"
            alt="Two people in pre-loved clothing outside a thrift shop"
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <div className="bg-sand">
        <div className="container-page grid gap-4 py-4 text-[12px] text-forest/80 sm:grid-cols-2 lg:grid-cols-4">
          {TICKER.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      </div>

      <section className="container-page py-16 sm:py-20">
        <h2 className="app-title text-[30px] sm:text-[38px]">A second life. A first choice.</h2>
        <p className="mt-3 text-sm text-muted">Well-made pieces, ready for their next chapter.</p>
        <div className="mt-8">
          <FeaturedProducts />
        </div>
      </section>

      <section className="bg-cream-deep py-16 sm:py-20">
        <div className="container-page">
          <h2 className="app-title text-[30px] sm:text-[38px]">Find your kind of everyday.</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <Link key={category.label} href={category.href} className="group">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-cream">
                  <Image
                    src={category.image}
                    alt={category.label}
                    fill
                    sizes="(min-width: 1024px) 22vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <p className="mt-3 text-[15px] text-ink">{category.label}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <h2 className="app-title text-[30px] sm:text-[38px]">Less effort. More possibility.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <div key={step.number} className="card-surface p-6">
              <p className="text-[11px] font-medium tracking-[0.12em] text-muted">{step.number}</p>
              <h3 className="mt-8 text-[15px] font-semibold text-forest">{step.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-forest text-white">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/60">
              Meet your wardrobe&apos;s second opinion
            </p>
            <h2 className="display-title mt-5 text-[38px] text-white sm:text-[46px]">Potential, seen differently.</h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/80">
              Two separate models give you a clearer picture: a price category and a recommended usage.
            </p>
            <Link
              href="/products/new"
              className={buttonStyles({ variant: "secondary", size: "md", className: "mt-8" })}
            >
              Try an evaluation
            </Link>
            <p className="mt-3 text-[11px] text-white/50">Preview · illustrative only</p>
          </div>

          <div className="rounded-2xl bg-cream p-6 text-ink sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-rust">Your piece, revaluated</p>
            <p className="mt-4 text-[17px] font-medium text-forest">A pre-loved denim jacket</p>
            <p className="mt-6 text-[13px] text-muted">Recommended usage: Reuse</p>
            <p className="mt-4 text-[13px] text-muted">Predicted price category</p>
            <p className="mt-1 text-[40px] leading-none tracking-tight text-forest">50–100</p>
            <p className="mt-5 text-xs text-muted">Price and usage are predicted by two separate models.</p>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <h2 className="app-title text-[30px] sm:text-[38px]">There&apos;s more than one way forward.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {CIRCULAR.map((card) => (
            <article key={card.title} className="card-surface overflow-hidden">
              <div className="relative aspect-[4/3]">
                <Image src={card.image} alt={card.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
              </div>
              <div className="p-6 text-center">
                <h3 className="text-[17px] font-semibold text-forest">{card.title}</h3>
                <p className="mt-2 text-[13px] text-muted">{card.body}</p>
                <Link
                  href={card.href}
                  className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-5" })}
                >
                  Explore {card.title.toLowerCase()}
                </Link>
              </div>
            </article>
          ))}
        </div>
        <Link href="/sustainability" className={buttonStyles({ variant: "secondary", className: "mt-8" })}>
          All circular solutions
        </Link>
      </section>

      <section className="bg-sand py-16 sm:py-20">
        <div className="container-page">
          <h2 className="app-title max-w-xl text-[30px] sm:text-[38px]">
            Better for your wardrobe. Considered for the world.
          </h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="text-[15px] font-semibold text-forest">Buy with clarity</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/75">
                Photos, measurements and visible defects, upfront.
              </p>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-forest">Sell with confidence</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/75">
                A guided listing flow and a price you control.
              </p>
            </div>
            <div>
              <h3 className="text-[15px] font-semibold text-forest">Keep good clothes going</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/75">
                Repair, reuse and pass on pieces with purpose.
              </p>
            </div>
          </div>
          <p className="mt-8 text-xs text-ink/60">
            Our impact starts with keeping clothes in use—not unverified numbers. Your profile brings your buying and
            selling journey together.
          </p>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="sage">Two models</Badge>
          <Badge tone="sand">16 product attributes</Badge>
          <Badge tone="outline">Photos never feed the models</Badge>
        </div>
      </section>
    </>
  );
}
