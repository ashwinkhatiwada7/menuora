import { cookies } from "next/headers";
import ProductFilter from "./product-filter";
import { getCategories } from "../../category/data/categories";

export default async function FilterSection() {
  const { data } = await getCategories({
    limit: "100",
  });

  return <ProductFilter categories={data} />;
}
