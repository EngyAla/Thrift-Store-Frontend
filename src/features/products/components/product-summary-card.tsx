import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { imageSrc } from "@/lib/images";
import { conditionLabel } from "@/features/catalog/components/product-card";

/** Product identity card shown beside evaluation and summary views. */
export function ProductSummaryCard({ product }: { product: Product }) {
  const { attributes } = product;

  return (
    <div className="card-surface p-4 sm:p-5">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-cream-deep">
        <Image
          src={imageSrc(product.coverImageUrl)}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 24vw, 80vw"
          className="object-cover"
        />
      </div>
      <h2 className="mt-5 text-xl font-semibold tracking-tight text-forest">{product.name}</h2>
      <p className="mt-2 text-sm text-muted">
        {attributes.brand} · {attributes.type} · {conditionLabel(attributes.condition)}
      </p>
      {product.latestEvaluation ? (
        <p className="mt-1 text-sm text-muted">
          Latest: EGP {product.latestEvaluation.priceCategoryLabel} · {product.latestEvaluation.usageOutcomeLabel}
        </p>
      ) : null}
      <Link href={`/products/${product.id}`} className="mt-4 inline-block text-sm text-forest underline-offset-4 hover:underline">
        View listing
      </Link>
    </div>
  );
}
