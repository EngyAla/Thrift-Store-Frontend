import { apiClient } from "./api-client";
import { normaliseEvaluation } from "./normalize";
import type { Evaluation, EvaluationFilters, EvaluationList } from "@/types/evaluation";

export const evaluationsService = {
  /** The backend answers `{ data, meta }`; rows are normalised before they reach a view. */
  list: async (filters: EvaluationFilters = {}): Promise<EvaluationList> => {
    const page = await apiClient.getList<Evaluation, Record<string, unknown>>("/evaluations", {
      query: { ...filters },
    });
    return { ...page, data: page.data.map(normaliseEvaluation) };
  },

  get: async (id: string) =>
    normaliseEvaluation(await apiClient.get<Evaluation>(`/evaluations/${encodeURIComponent(id)}`)),
};
