"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/product";
import { useSession } from "@/components/shared/session-provider";
import { SkeletonCards } from "@/components/ui/skeleton";
import { LinkButton } from "@/components/ui/button";
import { ProductCard } from "./product-card";

/**
 * Landing-page rail. The catalog requires a session, so signed-out visitors get
 * a sign-in prompt instead of placeholder products.
 */
export function FeaturedProducts() {
  const { status } = useSession();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (status !== "authenticated") return;

    let active = true;
    productsService
      .list({ page: 1, pageSize: 4, sort: "newest" })
      .then((result) => {
        if (active) setProducts(result.data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
    };
  }, [status]);

  if (status === "loading") return <SkeletonCards count={4} />;

  if (status === "anonymous" || failed) {
    return (
      <div className="rounded-xl bg-sand-soft px-6 py-8 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <p className="text-[15px] font-semibold text-forest">The rail is open to members.</p>
          <p className="mt-1 text-sm text-ink/70">Sign in to browse every pre-loved piece in the marketplace.</p>
        </div>
        <div className="mt-5 flex gap-3 sm:mt-0">
          <LinkButton href="/login" size="sm">
            Sign in
          </LinkButton>
          <LinkButton href="/signup" variant="secondary" size="sm">
            Create account
          </LinkButton>
        </div>
      </div>
    );
  }

  if (!products) return <SkeletonCards count={4} />;

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-white px-6 py-10">
        <p className="text-[15px] font-semibold text-forest">No pieces listed yet.</p>
        <p className="mt-1 text-sm text-muted">Be the first to give a garment its next chapter.</p>
        <LinkButton href="/products/new" size="sm" className="mt-5">
          List a piece
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
      <div className="col-span-2 lg:col-span-4">
        <Link
          href="/products"
          className="mt-2 inline-flex h-10 items-center rounded-lg border border-forest px-5 text-sm text-forest transition-colors hover:bg-cream-deep"
        >
          Shop all pre-loved
        </Link>
      </div>
    </div>
  );
}
