import type { Metadata } from "next";
import { CatalogBrowser } from "@/features/catalog/components/catalog-browser";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return <CatalogBrowser />;
}
