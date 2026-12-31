import React from "react";
import { getCategories } from "../data/categories";
import { CategoryDataTable } from "./category-datatable";
import { categoryColumns } from "./category-column";

import { ErrorMessage } from "@/utils/error-message";
import {
  getCategoriesByUserId,
  getCategoriesForCurrentUser,
} from "../data/category";

export default async function Category({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    limit?: string;
    page?: string;
    status?: string;
  }>;
}) {
  try {
    const [{ page, limit, search, status }] = await Promise.all([searchParams]);

    const res = await getCategoriesForCurrentUser({
      page,
      limit,
      search,
      status,
    });

    return (
      <CategoryDataTable
        columns={categoryColumns}
        data={res.data}
        meta={res.meta}
      />
    );
  } catch (error: any) {
    if ((error as Error).message) {
      return <ErrorMessage message={(error as Error).message} />;
    } else {
      return <ErrorMessage message={"Something Went Wrong"} />;
    }
  }
}
