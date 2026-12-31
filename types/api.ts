// src/types/api.ts
export type PaginationMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};
export type ApiSuccessResponse<T = void> = T extends void
  ? { message: string }
  : { data: T; message?: string; meta?: PaginationMeta };

export type ApiErrorResponse = {
  message: string;
  fieldErrors?: Record<string, string[] | undefined>; // For Zod fieldErrors
};

export type ApiResponse<T = void> = ApiSuccessResponse<T> | ApiErrorResponse;
