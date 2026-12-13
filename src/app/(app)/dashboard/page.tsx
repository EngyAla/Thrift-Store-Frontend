"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { dashboardService } from "@/services/dashboard.service";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="card-surface px-5 py-5">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="mt-3 text-[32px] font-semibold leading-none tracking-tight text-forest">{value}</p>
    </div>
  );
}

function BreakdownRows({ rows }: { rows: Array<{ label: string; count: number }> }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const highest = Math.max(...rows.map((row) => row.count), 0);

  return (
    <div className="mt-6 space-y-4">
      {rows.map((row) => {
        const share = total > 0 ? Math.round((row.count / total) * 100) : 0;
        const isLead = total > 0 && row.count === highest;
        return (
          <div key={row.label} className="grid grid-cols-[minmax(0,88px)_minmax(0,1fr)_2rem] items-center gap-3 sm:grid-cols-[minmax(0,110px)_minmax(0,1fr)_2rem]">
            <span className="truncate text-[13px] text-ink">{row.label}</span>
            <span className="h-4 overflow-hidden rounded-full bg-sand">
              <span
                className={`block h-full rounded-full ${isLead ? "bg-forest" : "bg-sage"}`}
                style={{ width: `${share}%` }}
              />
            </span>
            <span className="text-right text-[13px] text-ink">{row.count}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  const { data, error, loading, reload } = useApiData("dashboard", () => dashboardService.summary());

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="Dashboard"
        title="Welcome back"
        description="Your products and evaluations at a glance."
      />

      {loading ? (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-24" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-56" />
            <Skeleton className="h-56" />
          </div>
        </div>
      ) : error ? (
        <div className="mt-8">
          <DataError error={error} onRetry={reload} title="Dashboard unavailable" />
        </div>
      ) : data ? (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total products" value={data.totals.products} />
            <StatCard label="Products evaluated" value={data.totals.evaluatedProducts} />
            <StatCard label="Reuse predictions" value={data.totals.usagePredictions} />
            <StatCard label="Export predictions" value={data.totals.exportPredictions} />
            <StatCard label="Recycle predictions" value={data.totals.recyclePredictions} />
          </div>

          <div id="analytics" className="mt-6 grid scroll-mt-24 gap-6 lg:grid-cols-2">
            <section className="card-surface p-6 sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Products by predicted usage</h2>
              {data.totals.evaluatedProducts === 0 ? (
                <p className="mt-6 text-sm text-muted">
                  No evaluations yet. Evaluate a product to see how its recommended use is distributed.
                </p>
              ) : (
                <BreakdownRows rows={data.usageBreakdown.map((row) => ({ label: row.label, count: row.count }))} />
              )}
            </section>

            <section className="card-surface p-6 sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Products by predicted price category</h2>
              {data.totals.evaluatedProducts === 0 ? (
                <p className="mt-6 text-sm text-muted">
                  No evaluations yet. Evaluate a product to see how its price category is distributed.
                </p>
              ) : (
                <BreakdownRows rows={data.priceBreakdown.map((row) => ({ label: row.label, count: row.count }))} />
              )}
            </section>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <section className="card-surface p-6 sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Recent products</h2>
              {data.recentProducts.length === 0 ? (
                <EmptyState
                  title="Nothing listed yet"
                  description="Add a piece and it will appear here with its evaluation status."
                  action={
                    <LinkButton href="/products/new" size="sm">
                      Add a product
                    </LinkButton>
                  }
                  className="py-8"
                />
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {data.recentProducts.map((product) => (
                    <li key={product.id}>
                      <Link
                        href={`/products/${product.id}`}
                        className="flex items-center justify-between gap-4 py-3.5 text-sm text-ink transition-colors hover:text-forest"
                      >
                        <span className="truncate">{product.name}</span>
                        <span className="shrink-0 text-xs text-muted">{formatDate(product.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card-surface p-6 sm:p-7">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Recent evaluations</h2>
              {data.recentEvaluations.length === 0 ? (
                <EmptyState
                  title="No evaluations yet"
                  description="Run the models on one of your products to build a history here."
                  action={
                    <LinkButton href="/products" size="sm" variant="secondary">
                      Choose a product
                    </LinkButton>
                  }
                  className="py-8"
                />
              ) : (
                <ul className="mt-2 divide-y divide-line">
                  {data.recentEvaluations.map((evaluation) => (
                    <li key={evaluation.id}>
                      <Link
                        href={`/predictions/${evaluation.id}`}
                        className="flex items-center justify-between gap-4 py-3.5 text-sm text-ink transition-colors hover:text-forest"
                      >
                        <span className="truncate">
                          {evaluation.productName} · {evaluation.usageLabel}
                        </span>
                        <span className="shrink-0 text-xs text-muted">{formatDate(evaluation.evaluatedAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/products/new">Quick Add Product</LinkButton>
            <LinkButton href="/products" variant="secondary">
              View Products
            </LinkButton>
            <LinkButton href="/predictions" variant="secondary">
              View Prediction History
            </LinkButton>
          </div>
        </>
      ) : null}
    </div>
  );
}
