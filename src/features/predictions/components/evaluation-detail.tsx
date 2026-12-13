"use client";

import Image from "next/image";
import Link from "next/link";
import { DataError, isNotFound } from "@/components/shared/data-error";
import { PageHeader } from "@/components/shared/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge, usageTone } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import { useApiData } from "@/lib/use-api-data";
import { evaluationsService } from "@/services/evaluations.service";
import { attributeEntries } from "@/features/products/attributes";

export function EvaluationDetail({ evaluationId }: { evaluationId: string }) {
  const { data: evaluation, error, loading, reload } = useApiData(evaluationId, () =>
    evaluationsService.get(evaluationId),
  );

  if (loading) {
    return (
      <div className="container-page pb-14 pt-6">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="mt-8 h-10 w-72" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <Skeleton className="aspect-[4/5] w-full" />
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <Skeleton className="h-52 w-full" />
              <Skeleton className="h-52 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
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
            eyebrow="Evaluation"
            title="This evaluation no longer exists"
            description="It may have been removed along with the product it belonged to."
            action={<LinkButton href="/predictions">Back to prediction history</LinkButton>}
          />
        </div>
      );
    }
    return (
      <div className="container-page pb-14 pt-8">
        <DataError error={error} onRetry={reload} title="Evaluation unavailable" />
      </div>
    );
  }

  if (!evaluation) return null;

  const entries = evaluation.attributeSnapshot
    ? attributeEntries(evaluation.attributeSnapshot, evaluation.attributeLabels)
    : [];

  return (
    <div className="container-page pb-14 pt-6">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/predictions" className="transition-colors hover:text-forest">
          Prediction history
        </Link>
        <span className="px-1.5">/</span>
        <span className="text-ink">{evaluation.product.name}</span>
      </nav>

      <PageHeader
        eyebrow="Saved evaluation"
        title={evaluation.product.name}
        description={`Evaluated on ${formatDateTime(evaluation.evaluatedAt)}. Price and usage come from two independent models.`}
        actions={
          <LinkButton href={`/products/${evaluation.product.id}/evaluate`} variant="secondary">
            Evaluate again
          </LinkButton>
        }
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="card-surface p-4 sm:p-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cream-deep">
            <Image
              src={imageSrc(evaluation.product.thumbnailUrl)}
              alt={evaluation.product.name}
              fill
              sizes="(min-width: 1024px) 24vw, 80vw"
              className="object-cover"
            />
          </div>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-forest">{evaluation.product.name}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="sand">{evaluation.priceCategoryLabel}</Badge>
            <Badge tone={usageTone(evaluation.usageOutcome)}>{evaluation.usageOutcomeLabel}</Badge>
          </div>
          <Link
            href={`/products/${evaluation.product.id}`}
            className="mt-4 inline-block text-sm text-forest underline-offset-4 hover:underline"
          >
            View listing
          </Link>
        </div>

        <div>
          {evaluation.isStale ? (
            <Alert tone="warning" title="The product changed after this evaluation" className="mb-6">
              The attributes used here no longer match the listing. Run the models again to refresh the result.
            </Alert>
          ) : null}

          <div className="grid gap-6 md:grid-cols-2">
            <section className="card-surface p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">Price estimation</p>
              <p className="mt-7 text-sm text-muted">Estimated price category</p>
              <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight text-forest">
                {evaluation.priceCategoryLabel}
              </p>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                The model assigns the item to one of three price categories. It does not predict an exact price.
              </p>
            </section>

            <section className="card-surface p-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-rust">Usage estimation</p>
              <p className="mt-7 text-sm text-muted">Recommended usage</p>
              <p className="mt-1 text-[44px] font-semibold leading-none tracking-tight text-forest">
                {evaluation.usageOutcomeLabel}
              </p>
              <p className="mt-5 text-sm leading-relaxed text-muted">
                Possible outcomes are Reuse, Export or Recycle. The model returns exactly one for this item.
              </p>
            </section>
          </div>

          <section className="card-surface mt-6 p-6 sm:p-7">
            <h2 className="text-lg font-semibold tracking-tight text-forest">Attributes at evaluation time</h2>
            {entries.length > 0 ? (
              <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                {entries.map((entry) => (
                  <div key={entry.key}>
                    <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">{entry.label}</dt>
                    <dd className="mt-1 text-[15px] text-ink">{entry.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted">
                The attribute snapshot was not stored with this evaluation. Open the listing to see its current details.
              </p>
            )}
          </section>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/predictions" variant="secondary" className="justify-center">
              Back to history
            </LinkButton>
            <LinkButton href={`/products/${evaluation.product.id}`} variant="sage" className="justify-center">
              View Product
            </LinkButton>
            <LinkButton
              href={`/products/${evaluation.product.id}/evaluate`}
              className="justify-center sm:ml-auto"
            >
              Re-evaluate
            </LinkButton>
          </div>
        </div>
      </div>
    </div>
  );
}