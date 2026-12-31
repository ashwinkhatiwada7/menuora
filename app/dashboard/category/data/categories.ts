import { auth } from "@/lib/auth";
import api from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { Category } from "@/types/category-types";
import { cacheLife, cacheTag } from "next/cache";
import { headers } from "next/headers";

export interface GetCategoriesParams {
  page?: string;
  limit?: string;
  search?: string;
  status?: string;
}

export async function getCategories({
  page = "1",
  limit = "10",
  search,
  status,
}: GetCategoriesParams = {}): Promise<ApiSuccessResponse<Category[]>> {
  const cookie = (await headers()).get("cookie") ?? "";
  const res = await api.get<ApiSuccessResponse<Category[]>>("/api/category", {
    params: {
      page,
      limit,
      search,
      status,
    },
    headers: {
      Cookie: cookie,
    },
  });

  return res.data;
}
