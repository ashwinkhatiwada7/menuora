import axios, { AxiosError } from "axios";

import { authClient } from "./auth-client";
import { ApiErrorResponse } from "@/types/api";
export type FieldErrors = Record<string, string[] | undefined>;
export interface ApiError extends Error {
  status: number;

  fieldErrors: FieldErrors | null;
}
export function isApiError(err: unknown): err is ApiError {
  return err instanceof Error && "status" in err;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000, // 10 seconds
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Response Interceptor (e.g., global error handling)
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    if (!error.response) {
      return Promise.reject(
        new Error("Network Error! Please check your internet connection"),
      );
    }

    if (error.response.status === 401 && typeof window !== "undefined") {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            window.location.href = "/login";
          },
          onError: () => {
            window.location.href = "/login";
          },
        },
      });
    }

    const { status, data } = error.response;
    const apiError: ApiError = Object.assign(new Error(data.message), {
      status,
      fieldErrors: data?.fieldErrors || null,
    });

    return Promise.reject(apiError);
  },
);

export default api;
