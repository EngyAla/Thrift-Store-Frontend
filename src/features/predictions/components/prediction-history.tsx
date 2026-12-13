"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { Badge, usageTone } from "@/components/ui/badge";
import { Button, LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import { useApiData } from "@/lib/use-api-data";
import { catalogService } from "@/services/catalog.service";
import { evaluationsService } from "@/services/evaluations.service";
import type { EvaluationFilters } from "@/types/evaluation";

const PAGE_SIZE = 10;

export function PredictionHistory() {
  const [searchDraft, setSearchDraft] = useState("");
  const [q, setQ] = useState("");
  const [priceCategory, setPriceCategory] = useState("");
  const [usage, setUsage] = useState("");
  const [sort, setSort] = useState("evaluated_desc");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(searchDraft.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchDraft]);

  const filters: EvaluationFilters = {
    q: q || undefined,
    priceCategory: priceCategory ? [priceCategory] : undefined,
    usage: usage ? [usage] : undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  };

  const optionsState = useApiData("catalog-options", () => catalogService.getOptions());
  const historyState = useApiData(JSON.stringify(filters), () => evaluationsService.list(filters));

  const hasFilters = Boolean(q || priceCategory || usage);
  const data = historyState.data;

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="Evaluations"
        title="Prediction history"
        description="Review earlier price and usage evaluations."
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Search</span>
          <input
            type="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search by product name"
            className="h-12 w-full rounded-lg border border-line-strong/70 bg-white px-4 text-[15px] text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none"
          />
        </label>

        <Select
          label="Price category"
          placeholder="All"
          value={priceCategory}
          onChange={(event) => {
            setPriceCategory(event.target.value);
            setPage(1);
          }}
          options={(optionsState.data?.priceCategory ?? []).map((option) => ({ value: option.value, label: option.label }))}
          disabled={optionsState.loading}
        />

        <Select
          label="Usage"
          placeholder="All"
          value={usage}
          onChange={(event) => {
            setUsage(event.target.value);
            setPage(1);
          }}
          options={(optionsState.data?.circularUsage ?? []).map((option) => ({ value: option.value, label: option.label }))}
          disabled={optionsState.loading}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted">
          {data ? `${data.meta.total} ${data.meta.total === 1 ? "evaluation" : "evaluations"}` : "Loading evaluations…"}
        </p>
        <label className="flex items-center gap-2 text-[13px] text-muted">
          Sort by
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-line-strong/70 bg-white px-3 text-[13px] text-ink focus:border-forest focus:outline-none"
          >
            <option value="evaluated_desc">Newest first</option>
            <option value="evaluated_asc">Oldest first</option>
          </select>
        </label>
      </div>

      <div className="mt-4">
        {historyState.loading ? (
          <div className="card-surface divide-y divide-line">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 p-5">
                <Skeleton className="h-16 w-14" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-7 w-24" />
              </div>
            ))}
          </div>
        ) : historyState.error ? (
          <DataError error={historyState.error} onRetry={historyState.reload} title="History unavailable" />
        ) : data && data.data.length > 0 ? (
          <>
            <div className="card-surface divide-y divide-line">
              {data.data.map((evaluation) => (
                <div key={evaluation.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-cream-deep">
                      <Image
                        src={imageSrc(evaluation.product.thumbnailUrl)}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-ink">{evaluation.product.name}</p>
                      <p className="mt-1 text-xs text-muted">
                        Evaluated on {formatDate(evaluation.evaluatedAt)}
                        {evaluation.isStale ? " · needs a refresh" : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <Badge tone="sand">Price {evaluation.priceCategoryLabel}</Badge>
                    <Badge tone={usageTone(evaluation.usageOutcome)}>{evaluation.usageOutcomeLabel}</Badge>
                    <Link
                      href={`/predictions/${evaluation.id}`}
                      className="ml-1 flex h-9 items-center rounded-lg border border-forest px-4 text-[13px] text-forest transition-colors hover:bg-cream-deep"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} className="mt-8" />
          </>
        ) : (
          <EmptyState
            eyebrow="Nothing saved yet"
            title={hasFilters ? "No evaluations match these filters" : "No evaluations yet"}
            description={
              hasFilters
                ? "Try a broader search or clear the filters to see every saved evaluation."
                : "Evaluate a product with both models and save it to build a history here."
            }
            action={
              hasFilters ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearchDraft("");
                    setPriceCategory("");
                    setUsage("");
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <LinkButton href="/products">Choose a product</LinkButton>
              )
            }
          />
        )}
      </div>
    </div>
  );
}