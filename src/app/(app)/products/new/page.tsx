import type { Metadata } from "next";
import { ProductWizard } from "@/features/products/components/product-wizard";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return <ProductWizard />;
}