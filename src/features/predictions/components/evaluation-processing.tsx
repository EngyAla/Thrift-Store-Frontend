"use client";

import Image from "next/image";
import { SpinnerIcon } from "@/components/ui/icons";
import { imageSrc } from "@/lib/images";
import type { Product } from "@/types/product";

/** Processing state shown while the models run (design 11). */
export function EvaluationProcessing({ product }: { product: Product | null }) {
  return (
    <div className="mx-auto max-w-xl">
      <div className="card-surface px-6 py-10 text-center sm:px-10">
        {product ? (
          <>
            <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-lg bg-cream-deep">
              <Image src={imageSrc(product.coverImageUrl)} alt={product.name} fill sizes="192px" className="object-cover" />
            </div>
            <h2 className="mt-6 text-xl font-semibold tracking-tight text-forest">{product.name}</h2>
          </>
        ) : (
          <div className="mx-auto h-48 w-48 animate-pulse rounded-lg bg-cream-deep" />
        )}

        <div className="mt-6 rounded-xl bg-cream px-6 py-5 text-left">
          <div className="flex items-center gap-2.5">
            <SpinnerIcon className="h-4 w-4 text-forest" />
            <p className="text-[17px] font-semibold text-forest">Analyzing your clothing item…</p>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">Price and usage are evaluated by two separate models.</p>
        </div>

        <p className="mt-5 text-xs text-muted">No result is shown until the models respond.</p>
      </div>
    </div>
  );
}