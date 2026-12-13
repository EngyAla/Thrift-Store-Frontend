import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Condition is stored as a 1-5 rating; the card renders it the way the designs do. */
export function conditionLabel(condition: number): string {
  if (!Number.isFinite(condition) || condition <= 0) return "Not graded";
  if (condition >= 5) return "Excellent condition";
  if (condition === 4) return "Good condition";
  if (condition === 3) return "Fair condition";
  if (condition === 2) return "Well worn";
  return "Needs repair";
}

export function ProductCard({
  product,
  priority = false,
  className,
}: {
  product: Product;
  /** Set for the first row so the LCP image is not lazy-loaded. */
  priority?: boolean;
  className?: string;
}) {
  const { attributes, latestEvaluation } = product;

  return (
    <Link
      href={`/products/${product.id}`}
      className={cn(
        "group block overflow-hidden rounded-xl border border-line bg-white transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-[0_1px_0_0_#e8e4da,0_14px_34px_-22px_rgba(25,61,50,0.45)]",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-cream-deep">
        <Image
          src={imageSrc(product.coverImageUrl)}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.imageCount > 1 ? (
          <span className="absolute right-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-medium text-forest">
            {product.imageCount} photos
          </span>
        ) : null}
      </div>

      <div className="p-4 sm:p-5">
        <h3 className="truncate text-[15px] font-medium text-ink">{product.name}</h3>
        <p className="mt-1.5 text-[15px] font-semibold text-forest">
          {latestEvaluation ? `EGP ${latestEvaluation.priceCategoryLabel}` : "Awaiting evaluation"}
        </p>
        <p className="mt-2 text-xs text-muted">
          {attributes.size} · {conditionLabel(attributes.condition)}
        </p>
        <p className="mt-1 truncate text-xs text-muted">
          {product.seller.displayName}
          {product.seller.city ? ` · ${product.seller.city}` : ""}
        </p>
      </div>
    </Link>
  );
}
