import type { Paginated } from "./api";
import type { ProductAttributeLabels, ProductAttributes } from "./product";

export interface EvaluationProductRef {
  id: string;
  name: string;
  thumbnailUrl: string;
}

export interface Evaluation {
  id: string;
  product: EvaluationProductRef;
  priceCategory: string;
  priceCategoryLabel: string;
  usageOutcome: string;
  usageOutcomeLabel: string;
  evaluatedAt: string;
  isStale: boolean;
  attributeSnapshot?: ProductAttributes;
  attributeLabels?: ProductAttributeLabels;
}

export interface EvaluationFilters {
  q?: string;
  priceCategory?: string[];
  usage?: string[];
  sort?: string;
  page?: number;
  pageSize?: number;
}

export type EvaluationList = Paginated<Evaluation, Partial<Record<keyof EvaluationFilters, unknown>>>;
