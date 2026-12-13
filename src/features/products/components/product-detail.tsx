"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DataError, isNotFound } from "@/components/shared/data-error";
import { Alert } from "@/components/ui/alert";
import { Badge, usageTone } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import { imageSrc } from "@/lib/images";
import { useApiData } from "@/lib/use-api-data";
import { productsService } from "@/services/products.service";
import { conditionLabel } from "@/features/catalog/components/product-card";
import { attributeEntries } from "@/features/products/attributes";

export function ProductDetail({ productId }: { productId: string }) {
  const { data: product, error, loading, reload } = useApiData(productId, () => productsService.get(productId));
  const [activeImage, setActiveImage] = useState(0);

  if (loading) {
    return (
      <div className="container-page pb-14 pt-8">
        <Skeleton className="h-4 w-64" />
        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/5] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-52" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-14 w-full" />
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

  const { attributes, latestEvaluation } = product;
  const images = product.images && product.images.length > 0 ? product.images : null;
  const cover = imageSrc(images ? images[Math.min(activeImage, images.length - 1)]?.url : product.coverImageUrl);
  const entries = attributeEntries(attributes, product.attributeLabels);
  const detailKeys = ["stains", "smell", "holes", "pilling"];
  const details = entries.filter((entry) => detailKeys.includes(entry.key));

  return (
    <div className="container-page pb-14 pt-6">
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <Link href="/dashboard" className="transition-colors hover:text-forest">
          Dashboard
        </Link>
        <span className="px-1.5">/</span>
        <Link href="/products" className="transition-colors hover:text-forest">
          Products
        </Link>
        <span className="px-1.5">/</span>
        <span className="text-ink">{attributes.type}</span>
        <span className="px-1.5">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream-deep">
            <Image
              src={cover}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 92vw"
              className="object-cover"
            />
          </div>
          {images && images.length > 1 ? (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                    index === activeImage ? "border-forest" : "border-transparent"
                  }`}
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === activeImage}
                >
                  <Image src={imageSrc(image.url)} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <p className="eyebrow">
            {attributes.category} · {attributes.type}
          </p>
          <h1 className="display-title mt-4 text-[36px] sm:text-[46px]">{product.name}</h1>

          {latestEvaluation ? (
            <p className="mt-4 text-[26px] font-semibold tracking-tight text-forest">
              Predicted price · EGP {latestEvaluation.priceCategoryLabel}
            </p>
          ) : (
            <p className="mt-4 text-[22px] font-semibold tracking-tight text-forest">Not evaluated yet</p>
          )}
          <p className="mt-2 text-sm text-muted">
            {conditionLabel(attributes.condition)} · Seller-assessed
          </p>
          {latestEvaluation ? (
            <p className="mt-1 text-xs text-muted">
              Price and usage are model estimates, not exact values. Updated {formatDate(latestEvaluation.evaluatedAt)}.
            </p>
          ) : null}

          <p className="mt-5 text-[15px] leading-relaxed text-ink/80">
            A {attributes.colors.join(" and ").toLowerCase() || "neutral"} {attributes.material.toLowerCase()} {attributes.type.toLowerCase()},
            listed in size {attributes.size}. Cut: {attributes.cut.join(", ").toLowerCase() || "not specified"}.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-white px-5 py-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Brand &amp; fit</p>
              <p className="mt-2 text-[15px] text-ink">{attributes.brand}</p>
              <p className="text-[15px] text-ink">
                Size {attributes.size} · {attributes.cut.join(", ")}
              </p>
            </div>
            <div className="rounded-lg bg-white px-5 py-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Fabric &amp; finish</p>
              <p className="mt-2 text-[15px] text-ink">{attributes.material}</p>
              <p className="text-[15px] text-ink">
                {attributes.colors.join(", ")} · {attributes.pattern}
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-sand px-5 py-5">
            <h2 className="text-lg font-semibold text-forest">The details worth knowing</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm text-forest/80">
              {details.map((entry) => (
                <p key={entry.key}>
                  <span className="text-forest/60">{entry.label}: </span>
                  {entry.value}
                </p>
              ))}
            </div>
            <p className="mt-3 text-sm text-forest/70">Season: {attributes.season}. Trend: {attributes.trend}.</p>
          </div>

          <div className="mt-6 flex items-center gap-3">
            {product.seller.profileImageUrl ? (
              <span className="relative h-11 w-11 overflow-hidden rounded-full bg-cream-deep">
                <Image src={product.seller.profileImageUrl} alt="" fill sizes="44px" className="object-cover" />
              </span>
            ) : (
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-sm font-semibold text-forest">
                {product.seller.fullName.slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-sm font-medium text-forest">{product.seller.displayName}</p>
              <p className="text-xs text-muted">{product.seller.city ?? "Location not shared"}</p>
            </div>
          </div>

          {latestEvaluation ? (
            <div className="mt-6 rounded-xl border border-line bg-white px-5 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sand">EGP {latestEvaluation.priceCategoryLabel}</Badge>
                <Badge tone={usageTone(latestEvaluation.usageOutcome)}>{latestEvaluation.usageOutcomeLabel}</Badge>
                {latestEvaluation.isStale ? <Badge tone="rust">Needs re-evaluation</Badge> : null}
              </div>
              {latestEvaluation.isStale ? (
                <p className="mt-2 text-xs text-muted">
                  Attributes changed after this evaluation. Run the models again to refresh the result.
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="mt-7 flex flex-wrap gap-3">
            {product.isOwner ? (
              <>
                <LinkButton href={`/products/${product.id}/evaluate`} size="lg">
                  Evaluate Product
                </LinkButton>
                <LinkButton href={`/products/${product.id}/edit`} size="lg" variant="secondary">
                  Edit Product
                </LinkButton>
              </>
            ) : (
              <LinkButton href="/products" size="lg" variant="secondary">
                Back to catalog
              </LinkButton>
            )}
          </div>

          {!product.isOwner ? (
            <Alert tone="info" className="mt-6">
              Only the owner can edit or evaluate this listing.
            </Alert>
          ) : null}

          <p className="mt-5 text-xs leading-relaxed text-muted">
            Evaluation uses the 16 product attributes. Product images are not sent to the models.
          </p>
        </div>
      </div>
    </div>
  );
}
