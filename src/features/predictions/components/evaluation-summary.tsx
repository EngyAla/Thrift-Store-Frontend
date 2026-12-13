"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useApiData } from "@/lib/use-api-data";
import { invalidateApiCache } from "@/lib/api-cache";
import { ApiError } from "@/services/api-client";
import { productsService } from "@/services/products.service";
import { predictionsService } from "@/services/predictions.service";
import { attributeEntries } from "@/features/products/attributes";
import { ProductSummaryCard } from "@/features/products/components/product-summary-card";
import { ProbabilityBar } from "./probability-bar";
import { EvaluationProcessing } from "./evaluation-processing";

export function EvaluationSummary({ productId }: { productId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const productState = useApiData(`${productId}-product`, () => productsService.get(productId));
  const predictionState = useApiData(`${productId}-both`, () => predictionsService.both(productId), { cache: false });

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const onSave = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const evaluation = await predictionsService.saveEvaluation(productId);
      invalidateApiCache();
      toast({ tone: "success", title: "Evaluation saved", description: "It now appears in your history." });
      router.push(`/predictions/${evaluation.id}`);
    } catch (caught) {
      setSaveError(caught instanceof ApiError ? caught.message : "We could not save the evaluation. Try again.");
    } finally {
      setSaving(false);
    }
  };

  if (predictionState.loading || productState.loading) {
    return (
      <div className="container-page pb-14 pt-6">
        <PageHeader eyebrow="Prediction results" title="Evaluation summary" />
        <div className="mt-8">
          <EvaluationProcessing product={productState.data} />
        </div>
      </div>
    );
  }

  if (predictionState.error) {
    return (
      <div className="container-page pb-14 pt-6">
        <PageHeader eyebrow="Prediction results" title="Evaluation summary" />
        <div className="mt-8 max-w-2xl">
          <DataError error={predictionState.error} onRetry={predictionState.reload} title="The models did not answer" />
          <LinkButton href={`/products/${productId}/evaluate`} variant="secondary" className="mt-5">
            Back to evaluations
          </LinkButton>
        </div>
      </div>
    );
  }

  const prediction = predictionState.data;
  const product = productState.data;
  if (!prediction) return null;

  const entries = attributeEntries(prediction.attributes, product?.attributeLabels);

  return (
    <div className="container-page pb-14 pt-6">
      <PageHeader
        eyebrow="Prediction results"
        title="Evaluation summary"
        description="Two separate models evaluated this item. Price estimation and usage estimation are independent results."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {product ? <ProductSummaryCard product={product} /> : <div />}

        <div>
          <div className="grid gap-6 md:grid-cols-2">
            <section className="card-surface p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">Price estimation</p>
                <p className="text-xs text-muted">Classification</p>
              </div>
              <p className="mt-7 text-sm text-muted">Estimated price category</p>
              <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight text-forest">
                {prediction.price.priceCategoryLabel}
              </p>
              <div className="mt-6">
                <ProbabilityBar items={prediction.price.probabilities} selected={prediction.price.priceCategory} />
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                The model assigns the item to one of three price categories. It does not predict an exact price.
              </p>
            </section>

            <section className="card-surface p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">Usage estimation</p>
                <p className="text-xs text-muted">Classification</p>
              </div>
              <p className="mt-7 text-sm text-muted">Recommended usage</p>
              <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight text-forest">
                {prediction.usage.usageOutcomeLabel}
              </p>
              <p className="mt-6 text-sm leading-relaxed text-muted">
                Possible outcomes: Reuse, Export or Recycle. The model returns one outcome for this item.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-muted">Based on the item&apos;s 16 product attributes.</p>
            </section>
          </div>

          <section className="card-surface mt-6 p-6 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight text-forest">Product attributes · 16 model inputs</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
              {entries.map((entry) => (
                <div key={entry.key}>
                  <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">{entry.label}</dt>
                  <dd className="mt-1 text-[15px] text-ink">{entry.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs text-muted">Offline model inputs only. Product images are not used by the models.</p>
          </section>

          {saveError ? (
            <Alert tone="error" className="mt-5">
              {saveError}
            </Alert>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <LinkButton href={`/products/${productId}`} variant="secondary" className="justify-center">
              Back to Product
            </LinkButton>
            <LinkButton href={`/products/${productId}/edit`} variant="sage" className="justify-center">
              Edit Product
            </LinkButton>
            <Button onClick={onSave} loading={saving} className="justify-center sm:ml-auto">
              Save Evaluation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}