"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { Button, LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SkeletonCards } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { pluralise } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import { invalidateApiCache } from "@/lib/api-cache";
import { useApiData } from "@/lib/use-api-data";
import { ApiError } from "@/services/api-client";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/product";
import { conditionLabel } from "@/features/catalog/components/product-card";

const PAGE_SIZE = 8;

/** The delete dialog is secondary UI: load its chunk when the first delete starts. */
const Modal = dynamic(() => import("@/components/ui/modal").then((mod) => mod.Modal), { ssr: false });

export function MyProducts() {
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const { data, error, loading, reload } = useApiData(`mine-${page}`, () =>
    productsService.listMine({ page, pageSize: PAGE_SIZE, sort: "newest" }),
  );

  const onDelete = async () => {
    if (!pending) return;
    setDeleting(true);
    try {
      await productsService.remove(pending.id);
      invalidateApiCache();
      toast({ tone: "success", title: "Product deleted", description: `${pending.name} is no longer listed.` });
      setPending(null);
      if (data && data.data.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        await reload();
      }
    } catch (caught) {
      toast({
        tone: "error",
        title: "Could not delete the product",
        description: caught instanceof ApiError ? caught.message : "Try again shortly.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="My products"
        title="My products"
        description="View, edit, evaluate or delete your items."
        actions={<LinkButton href="/products/new">Add product</LinkButton>}
      />

      <div className="mt-8">
        {loading ? (
          <SkeletonCards count={4} />
        ) : error ? (
          <DataError error={error} onRetry={reload} title="Your products are unavailable" />
        ) : data && data.data.length > 0 ? (
          <>
            <p className="mb-4 text-[13px] text-muted">{pluralise(data.meta.total, "listing")}</p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {data.data.map((product, index) => (
                <article key={product.id} className="card-surface card-interactive flex flex-col p-4">
                  <Link href={`/products/${product.id}`} className="relative block aspect-[4/5] overflow-hidden rounded-lg bg-cream-deep">
                    <Image
                      src={imageSrc(product.coverImageUrl)}
                      alt={product.name}
                      fill
                      priority={index < 4}
                      sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 90vw"
                      className="object-cover"
                    />
                  </Link>
                  <h2 className="mt-4 truncate text-[15px] font-semibold text-forest">{product.name}</h2>
                  <p className="mt-1 text-xs text-muted">
                    {product.attributes.brand} · {product.attributes.type} · {conditionLabel(product.attributes.condition)}
                  </p>
                  {product.latestEvaluation ? (
                    <p className="mt-1 text-xs text-muted">
                      EGP {product.latestEvaluation.priceCategoryLabel} · {product.latestEvaluation.usageOutcomeLabel}
                    </p>
                  ) : (
                    <p className="mt-1 text-xs text-muted">Not evaluated yet</p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Link
                      href={`/products/${product.id}`}
                      className="flex h-9 items-center rounded-lg border border-forest px-3.5 text-[13px] text-forest transition-all duration-200 ease-out hover:bg-cream-deep active:scale-[0.98]"
                    >
                      View
                    </Link>
                    <Link
                      href={`/products/${product.id}/edit`}
                      className="flex h-9 items-center rounded-lg border border-forest px-3.5 text-[13px] text-forest transition-all duration-200 ease-out hover:bg-cream-deep active:scale-[0.98]"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/products/${product.id}/evaluate`}
                      className="flex h-9 items-center rounded-lg bg-forest px-3.5 text-[13px] text-white transition-all duration-200 ease-out hover:bg-forest-deep active:scale-[0.98]"
                    >
                      Evaluate
                    </Link>
                    <button
                      type="button"
                      onClick={() => setPending(product)}
                      className="flex h-9 items-center rounded-lg border border-line-strong px-3.5 text-[13px] text-ink transition-all duration-200 ease-out hover:border-rust hover:text-rust active:scale-[0.98]"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} className="mt-10" />
          </>
        ) : (
          <EmptyState
            eyebrow="No listings yet"
            title="Your rail is empty"
            description="Add your first piece and it will appear here with its evaluation status."
            action={<LinkButton href="/products/new">Add your first product</LinkButton>}
          />
        )}
      </div>

      <Modal
        open={Boolean(pending)}
        onClose={() => (deleting ? undefined : setPending(null))}
        title="Delete this product?"
        description={
          pending
            ? `“${pending.name}” and its saved evaluation will be removed. This cannot be undone.`
            : undefined
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPending(null)} disabled={deleting}>
              Cancel
            </Button>
            <Button variant="danger" onClick={onDelete} loading={deleting}>
              Delete product
            </Button>
          </>
        }
      />
    </div>
  );
}