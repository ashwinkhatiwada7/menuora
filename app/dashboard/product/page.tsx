import { Suspense } from "react";
import ProductFilter from "./_components/product-filter";
import ProductHeader from "./_components/product-header";
import FilterSection from "./_components/filter-section";
import Product from "./_components/product";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    limit?: string;
    page?: string;
    status?: string;
  }>;
}) {
  return (
    <div className=" w-full flex flex-col gap-4">
      <ProductHeader />
      <Suspense fallback={"filter loading"}>
        <FilterSection />
      </Suspense>

      <Suspense fallback={"loading..."}>
        <Product searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
