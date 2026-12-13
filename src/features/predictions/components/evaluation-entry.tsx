"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataError, isNotFound } from "@/components/shared/data-error";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useApiData } from "@/lib/use-api-data";
import { productsService } from "@/services/products.service";
import { ProductSummaryCard } from "@/features/products/components/product-summary-card";

const ACTIONS = [
  {
    key: "price",
    eyebrow: "Price estimation",
    body: "Predicts one price category: Less than 50, 50–100 or 100–150. It does not give an exact price.",
    cta: "Evaluate Price",
    variant: "sage" as const,
  },
  {
    key: "usage",
    eyebrow: "Usage estimation",
    body: "Predicts one recommended usage: Reuse, Export or Recycle.",
    cta: "Evaluate Usage",
    variant: "sage" as const,
  },
  {
    key: "summary",
    eyebrow: "Both models",
    body: "Runs both models separately and shows a combined summary with two independent results.",
    cta: "Evaluate Both",
    variant: "primary" as const,
  },
];

export function EvaluationEntry({ productId }: { productId: string }) {
  const { data: product, error, loading, reload } = useApiData(productId, () => productsService.get(productId));

  if (loading) {
    return (
      <div className="container-page pb-14">
        <Skeleton className="mt-10 h-9 w-72" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <Skeleton className="h-96" />
          <div className="space-y-4">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    if (isNotFound(error)) {
      return (
        <div className="container-page pb-14">
          <EmptyState
            title="Product not found"
            description="This listing may have been removed, or the link may be incomplete."
            action={<LinkButton href="/products">Back to the catalog</LinkButton>}
          />
        </div>
      );
    }
    return (
      <div className="container-page pb-14 pt-8">
        <DataError error={error} onRetry={reload} title="Product unavailable" />
      </div>
    );
  }

  if (!product) return null;

  const base = `/products/${product.id}/evaluate`;

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="Evaluate product"
        title="Choose an evaluation"
        description="Price and usage come from two separate models. Run one, or run both."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ProductSummaryCard product={product} />

        <div>
          <div className="space-y-4">
            {ACTIONS.map((action) => (
              <div
                key={action.key}
                className="card-surface flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">{action.eyebrow}</p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink">{action.body}</p>
                </div>
                <LinkButton
                  href={`${base}/${action.key}`}
                  variant={action.variant}
                  className="shrink-0 justify-center sm:min-w-44"
                >
                  {action.cta}
                </LinkButton>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-muted">Models use the 16 product attributes only. Product images are not used.</p>

          <Link href={`/products/${product.id}`} className="mt-5 inline-block text-sm text-forest underline-offset-4 hover:underline">
            Back to product
          </Link>
        </div>
      </div>
    </div>
  );
}