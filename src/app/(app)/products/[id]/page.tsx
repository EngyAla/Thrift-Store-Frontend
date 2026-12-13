import type { Metadata } from "next";
import { ProductDetail } from "@/features/products/components/product-detail";

export const metadata: Metadata = { title: "Product details" };

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetail productId={id} />;
}
