import { Suspense } from "react";
import Category from "./_components/category";
import CategoryHeader from "./_components/category-header";
import CategoryFilter from "./_components/category-filter";
import CategoryFilterSkeleton, {
  CategoryTableSkeleton,
} from "./_components/category-skeleton";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    limit?: string;
    page?: string;
    status?: string;
  }>;
}) {
  return (
    <div className=" w-full flex flex-col gap-4">
      <CategoryHeader />
      <Suspense fallback={<CategoryFilterSkeleton />}>
        <CategoryFilter />
      </Suspense>
      <Suspense fallback={<CategoryTableSkeleton />}>
        <Category searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
