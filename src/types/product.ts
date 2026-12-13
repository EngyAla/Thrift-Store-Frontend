import type { Paginated } from "./api";

/** The 16 model inputs, in the shape the backend stores and returns them. */
export interface ProductAttributes {
  cut: string[];
  stains: string;
  smell: string;
  season: string;
  condition: number;
  pattern: string;
  material: string;
  pilling: number;
  size: string;
  holes: string;
  colors: string[];
  trend: string;
  category: string;
  brand: string;
  type: string;
  styleHoles: boolean;
}

export type ProductAttributeKey = keyof ProductAttributes;

/** Human-readable rendering of the same 16 inputs, used by the Review screen. */
export type ProductAttributeLabels = Record<ProductAttributeKey, string>;

export interface ProductSeller {
  id: string;
  fullName: string;
  displayName: string;
  profileImageUrl: string | null;
  city: string | null;
}

export interface LatestEvaluation {
  priceCategory: string;
  priceCategoryLabel: string;
  usageOutcome: string;
  usageOutcomeLabel: string;
  evaluatedAt: string;
  isStale: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  coverImageUrl: string;
  imageCount: number;
  attributes: ProductAttributes;
  seller: ProductSeller;
  isOwner: boolean;
  latestEvaluation: LatestEvaluation | null;
  createdAt: string;
  updatedAt: string;
  attributeLabels?: ProductAttributeLabels;
  images?: ProductImage[];
}

export interface ProductFilters {
  q?: string;
  category?: string;
  type?: string;
  size?: string;
  brand?: string;
  condition?: string | number;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export type ProductList = Paginated<Product, Partial<Record<keyof ProductFilters, unknown>>>;

/** Body of the `payload` part of `POST /products`. */
export interface CreateProductInput extends ProductAttributes {
  name: string;
}

export type UpdateProductInput = Partial<CreateProductInput> & { name?: string };

export interface MyProductFilters {
  q?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}
