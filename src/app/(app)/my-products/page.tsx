import type { Metadata } from "next";
import { MyProducts } from "@/features/products/components/my-products";

export const metadata: Metadata = { title: "My products" };

export default function MyProductsPage() {
  return <MyProducts />;
}