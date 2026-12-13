"use client";

import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { SkeletonCards } from "@/components/ui/skeleton";
import { SearchIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { pluralise } from "@/lib/format";
import { useApiData } from "@/lib/use-api-data";
import { catalogService } from "@/services/catalog.service";
import { productsService } from "@/services/products.service";
import type { CatalogOptions } from "@/types/catalog";
import type { ProductFilters } from "@/types/product";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 12;
const CONDITION_OPTIONS = [5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: `Rating ${value}` }));

interface FilterState {
  q: string;
  category: string;
  type: string;
  brand: string;
  size: string;
  condition: string;
}

const EMPTY_FILTERS: FilterState = { q: "", category: "", type: "", brand: "", size: "", condition: "" };

function FilterChip({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-10 rounded-lg border px-4 text-[13px] transition-colors",
        active ? "border-forest bg-forest text-white" : "border-line-strong bg-white text-ink hover:border-forest",
      )}
    >
      {children}
    </button>
  );
}

function FilterPanel({
  options,
  filters,
  onChange,
  onClear,
}: {
  options: CatalogOptions | null;
  filters: FilterState;
  onChange: (patch: Partial<FilterState>) => void;
  onClear: () => void;
}) {
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-forest">Filters</h2>
        {hasFilters ? (
          <button type="button" onClick={onClear} className="text-xs text-rust underline-offset-4 hover:underline">
            Clear
          </button>
        ) : null}
      </div>

      <fieldset className="mt-5">
        <legend className="text-[13px] font-medium text-ink">Category</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(options?.category ?? []).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ category: filters.category === option.value ? "" : option.value, type: "" })}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                filters.category === option.value
                  ? "border-forest bg-forest text-white"
                  : "border-line-strong text-ink hover:border-forest",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[13px] font-medium text-ink">Size</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {(options?.size ?? []).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange({ size: filters.size === option.value ? "" : option.value })}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs transition-colors",
                filters.size === option.value
                  ? "border-forest bg-forest text-white"
                  : "border-line-strong text-ink hover:border-forest",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <Select
          label="Brand"
          value={filters.brand}
          onChange={(event) => onChange({ brand: event.target.value })}
          options={(options?.brand ?? []).map((option) => ({ value: option.value, label: option.label }))}
          placeholder="All brands"
        />
      </div>

      <div className="mt-5">
        <Select
          label="Condition"
          value={filters.condition}
          onChange={(event) => onChange({ condition: event.target.value })}
          options={CONDITION_OPTIONS}
          placeholder="Any condition"
        />
      </div>
    </div>
  );
}

export function CatalogBrowser() {
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [searchDraft, setSearchDraft] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const query: ProductFilters = {
    q: filters.q || undefined,
    category: filters.category || undefined,
    type: filters.type || undefined,
    brand: filters.brand || undefined,
    size: filters.size || undefined,
    condition: filters.condition || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE,
  };

  const optionsState = useApiData("catalog-options", () => catalogService.getOptions());
  const listState = useApiData(JSON.stringify(query), () => productsService.list(query));

  const applyFilters = (patch: Partial<FilterState>) => {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  };

  const onSubmitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyFilters({ q: searchDraft.trim() });
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setSearchDraft("");
    setPage(1);
  };

  const quickPills: Array<{ label: string; patch: Partial<FilterState> }> = [
    { label: "All pieces", patch: { category: "", type: "" } },
    ...(optionsState.data?.category ?? []).map((option) => ({
      label: option.label,
      patch: { category: option.value, type: "" },
    })),
    ...(optionsState.data?.type ?? [])
      .filter((option) => /jacket|dress|jeans/i.test(option.label))
      .slice(0, 3)
      .map((option) => ({ label: option.label, patch: { type: option.value, category: "" } })),
  ];

  const list = listState.data;
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="The pre-loved edit"
        title="Good finds. New beginnings."
        description="Thoughtfully chosen pieces. Clearly described. Ready to be yours."
        display
      />

      <form onSubmit={onSubmitSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={searchDraft}
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search for denim, linen, your next favourite…"
            aria-label="Search products"
            className="h-12 w-full rounded-lg border border-line-strong/70 bg-white pl-11 pr-4 text-[15px] text-ink placeholder:text-muted/80 focus:border-forest focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" className="flex-1 sm:flex-none sm:px-10">
            Search
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="lg:hidden"
            onClick={() => setFiltersOpen((current) => !current)}
            aria-expanded={filtersOpen}
          >
            Filters
          </Button>
        </div>
      </form>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {quickPills.map((pill) => {
          const active =
            pill.label === "All pieces"
              ? !filters.category && !filters.type
              : pill.patch.category
                ? filters.category === pill.patch.category && !filters.type
                : filters.type === pill.patch.type && !filters.category;
          return (
            <FilterChip key={pill.label} active={active} onClick={() => applyFilters(pill.patch)}>
              {pill.label}
            </FilterChip>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <div className={cn("lg:block", filtersOpen ? "block" : "hidden")}>
          {optionsState.loading ? (
            <div className="card-surface h-80 animate-pulse" />
          ) : optionsState.error ? (
            <DataError error={optionsState.error} onRetry={optionsState.reload} title="Filters unavailable" />
          ) : (
            <FilterPanel
              options={optionsState.data}
              filters={filters}
              onChange={applyFilters}
              onClear={clearFilters}
            />
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-muted">{list ? pluralise(list.meta.total, "piece") : "Loading pieces…"}</p>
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
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </label>
          </div>

          <div className="mt-4">
            {listState.loading ? (
              <SkeletonCards count={6} />
            ) : listState.error ? (
              <DataError error={listState.error} onRetry={listState.reload} title="Catalog unavailable" />
            ) : list && list.data.length > 0 ? (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {list.data.map((product, index) => (
                    <ProductCard key={product.id} product={product} priority={index < 3} />
                  ))}
                </div>
                <Pagination page={list.meta.page} totalPages={list.meta.totalPages} onChange={setPage} className="mt-10" />
              </>
            ) : (
              <EmptyState
                eyebrow="Empty search"
                title={filters.q ? `No pieces match “${filters.q}”` : "No pieces match these filters"}
                description="Try a broader search, a different size, or clear the filters to see everything."
                action={
                  hasFilters || filters.q ? (
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : (
                    <Button onClick={listState.reload}>Refresh catalog</Button>
                  )
                }
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
