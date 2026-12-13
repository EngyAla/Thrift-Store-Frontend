import type { ProductAttributes } from "./product";

export interface PredictionProbability {
  value: string;
  label: string;
  probability: number;
}

export interface PriceResult {
  priceCategory: string;
  priceCategoryLabel: string;
  probabilities: PredictionProbability[];
}

export interface UsageResult {
  usageOutcome: string;
  usageOutcomeLabel: string;
  probabilities: PredictionProbability[];
}

interface PredictionBase {
  productId: string;
  generatedAt: string;
  attributes: ProductAttributes;
}

export interface PricePrediction extends PredictionBase {
  price: PriceResult;
}

export interface UsagePrediction extends PredictionBase {
  usage: UsageResult;
}

export interface CombinedPrediction extends PredictionBase {
  price: PriceResult;
  usage: UsageResult;
}
