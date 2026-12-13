"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { LinkButton } from "@/components/ui/button";
import { useApiData } from "@/lib/use-api-data";
import { productsService } from "@/services/products.service";
import { predictionsService } from "@/services/predictions.service";
import { ProductSummaryCard } from "@/features/products/components/product-summary-card";
import { ProbabilityBar } from "./probability-bar";
import { EvaluationProcessing } from "./evaluation-processing";

export function PriceEvaluation({ productId }: { productId: string }) {
  const productState = useApiData(`${productId}-product`, () => productsService.get(productId));
  const predictionState = useApiData(`${productId}-price`, () => predictionsService.price(productId), { cache: false });

  if (predictionState.loading || productState.loading) {
    return (
      <div className="container-page pb-14 pt-6">
        <PageHeader eyebrow="Price estimation" title="Price prediction result" />
        <div className="mt-8">
          <EvaluationProcessing product={productState.data} />
        </div>
      </div>
    );
  }

  if (predictionState.error) {
    return (
      <div className="container-page pb-14 pt-6">
        <PageHeader eyebrow="Price estimation" title="Price prediction result" />
        <div className="mt-8 max-w-2xl">
          <DataError error={predictionState.error} onRetry={predictionState.reload} title="The price model did not answer" />
          <LinkButton href={`/products/${productId}`} variant="secondary" className="mt-5">
            Back to product
          </LinkButton>
        </div>
      </div>
    );
  }

  const prediction = predictionState.data;
  const product = productState.data;
  if (!prediction) return null;

  return (
    <div className="container-page pb-14 pt-6">
      <PageHeader eyebrow="Price estimation" title="Price prediction result" />

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {product ? <ProductSummaryCard product={product} /> : <div />}

        <div className="card-surface p-6 sm:p-9">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">Price estimation</p>
            <p className="text-xs text-muted">Classification</p>
          </div>

          <p className="mt-7 text-sm text-muted">Estimated price category</p>
          <p className="mt-1 text-[56px] font-semibold leading-none tracking-tight text-forest sm:text-[64px]">
            {prediction.price.priceCategoryLabel}
          </p>

          <div className="mt-7">
            <ProbabilityBar items={prediction.price.probabilities} selected={prediction.price.priceCategory} />
          </div>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted">
            The price model places this item in one of three price categories using its 16 product attributes. It does
            not predict an exact price.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <LinkButton href={`/products/${productId}`} variant="secondary" className="justify-center">
              Back to Product
            </LinkButton>
            <LinkButton href={`/products/${productId}/evaluate/usage`} variant="sage" className="justify-center">
              Evaluate Usage
            </LinkButton>
            <LinkButton href={`/products/${productId}/evaluate/summary`} className="justify-center">
              Combined Summary
            </LinkButton>
          </div>

          <p className="mt-5 text-xs text-muted">
            Generated {new Date(prediction.generatedAt).toLocaleString("en-GB")} · Results are not saved until you save
            the evaluation.
          </p>
        </div>
      </div>

      <p className="mt-6 text-xs text-muted">
        <Link href="/how-it-works" className="underline-offset-4 hover:underline">
          How the models work
        </Link>
      </p>
    </div>
  );
}