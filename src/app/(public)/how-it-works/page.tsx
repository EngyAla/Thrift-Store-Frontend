import type { Metadata } from "next";
import { LinkButton } from "@/components/ui/button";
import { LeafIcon, SparkIcon, UploadIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "List a piece, describe its 16 clothing attributes, and see a predicted price range and recommended next use.",
};

const STEPS = [
  {
    number: "01",
    title: "List the piece",
    body: "Add one to six photos and describe the item: category, brand, type, size, season, material and colours. Photos appear on the listing only.",
    icon: UploadIcon,
  },
  {
    number: "02",
    title: "Describe its condition",
    body: "Cut, pattern, trend, holes, stains, smell, pilling and an overall condition rating from 1 to 5. These 16 attributes are all the models read.",
    icon: SparkIcon,
  },
  {
    number: "03",
    title: "Read the results",
    body: "The price model returns one of three categories and the usage model recommends reuse, export or recycle. Save the evaluation to keep it in your history.",
    icon: LeafIcon,
  },
];

export default function HowItWorksPage() {
  return (
    <div className="container-page pb-16 pt-10 sm:pt-16">
      <p className="eyebrow">How it works</p>
      <h1 className="display-title mt-5 max-w-4xl text-[42px] sm:text-[64px]">
        Less effort.
        <br />
        More possibility.
      </h1>
      <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-muted">
        ReValuate pairs a clear listing with two independent classification models, so every piece gets a realistic
        starting point for its next chapter.
      </p>

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {STEPS.map((step) => (
          <article key={step.number} className="card-surface p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rust">{step.number}</span>
              <step.icon className="h-6 w-6 text-forest" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-forest">{step.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p>
          </article>
        ))}
      </div>

      <div className="mt-12 grid gap-6 rounded-xl bg-forest px-6 py-10 text-white sm:px-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">Two models, two answers</p>
          <h2 className="display-title mt-4 text-[34px] text-white sm:text-[42px]">Price and use are separate questions.</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-white/85">
            The price model places a garment in one of three categories: less than 50, 50–100 or 100–150. It does not
            predict an exact price. The usage model recommends reuse, export or recycle. Each result comes with its own
            confidence across the possible outcomes.
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-white/60">
            Models use the 16 product attributes only. Product images are never sent to the models.
          </p>
        </div>
        <dl className="grid content-start gap-4 sm:grid-cols-2">
          {[
            ["Price categories", "Under 50 · 50–100 · 100–150"],
            ["Usage outcomes", "Reuse · Export · Recycle"],
            ["Inputs", "16 clothing attributes"],
            ["Saved history", "One evaluation per product"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-white/15 px-5 py-4">
              <dt className="text-[11px] uppercase tracking-[0.12em] text-white/55">{label}</dt>
              <dd className="mt-2 text-sm text-white">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-12 flex flex-col gap-4 rounded-xl bg-sand-soft px-6 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <div>
          <h2 className="text-xl font-semibold text-forest">Ready with a piece?</h2>
          <p className="mt-1 text-sm text-ink/70">Listing takes about two minutes and you can evaluate straight after.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/products/new">Add a product</LinkButton>
          <LinkButton href="/products" variant="secondary">
            Browse the catalog
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
