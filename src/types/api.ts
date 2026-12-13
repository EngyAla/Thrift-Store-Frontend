export interface ApiEnvelope<T> {
  data: T;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
    requestId?: string;
  };
}

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T, F = Record<string, unknown>> {
  data: T[];
  meta: PageMeta & { appliedFilters: F };
}

export interface Option {
  value: string;
  label: string;
}

export type SortDirection = "newest" | "oldest";
