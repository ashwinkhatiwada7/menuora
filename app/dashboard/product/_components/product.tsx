import { headers } from "next/headers";

import { Suspense } from "react";
// import { getProducts } from "../data/product";

import { ProductDataTable } from "./product-datatable";
import { productColumns } from "./product-column";
import { getProductsForCurrentUser } from "../data/product";
import { ErrorMessage } from "@/utils/error-message";

export default async function Product({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    limit?: string;
    page?: string;
    category?: string;
    status?: string;
  }>;
}) {
  try {
    const headerList = await headers();
    const cookie = headerList.get("cookie") ?? "";

    const [{ page, limit, search, status, category }] = await Promise.all([
      searchParams,
    ]);
    const res = await getProductsForCurrentUser({
      page: page,
      limit: limit,
      search: search,
      status: status,
      category: category,
    });

    return (
      <div>
        <ProductDataTable
          columns={productColumns}
          data={res.data}
          meta={res.meta}
        />
      </div>
    );
  } catch (error: any) {
    console.log(error);
    return <ErrorMessage message="Could not load products, Please try again" />;
  }
}
