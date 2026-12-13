import type { Option } from "./api";

/**
 * The 18 vocabularies returned by `GET /catalog/options`. Values must be sent
 * back verbatim, so the UI never rewrites or title-cases them.
 */
export interface CatalogOptions {
  category: Option[];
  brand: Option[];
  type: Option[];
  size: Option[];
  season: Option[];
  material: Option[];
  colors: Option[];
  cut: Option[];
  pattern: Option[];
  trend: Option[];
  stains: Option[];
  smell: Option[];
  holes: Option[];
  condition: Option[];
  pilling: Option[];
  styleHoles: Option[];
  priceCategory: Option[];
  circularUsage: Option[];
}

export type CatalogOptionKey = keyof CatalogOptions;
