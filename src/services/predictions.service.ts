import { apiClient } from "./api-client";
import type { CombinedPrediction, PricePrediction, UsagePrediction } from "@/types/prediction";
import type { Evaluation } from "@/types/evaluation";

const base = (productId: string) => `/products/${encodeURIComponent(productId)}`;

export const predictionsService = {
  price: (productId: string) => apiClient.post<PricePrediction>(`${base(productId)}/predictions/price`),

  usage: (productId: string) => apiClient.post<UsagePrediction>(`${base(productId)}/predictions/usage`),

  both: (productId: string) => apiClient.post<CombinedPrediction>(`${base(productId)}/predictions`),

  /** Runs both models and upserts the product's stored evaluation. */
  saveEvaluation: (productId: string) => apiClient.post<Evaluation>(`${base(productId)}/evaluations`),
};
