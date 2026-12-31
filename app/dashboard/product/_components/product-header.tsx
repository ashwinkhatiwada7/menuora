"use client";
import { Button } from "@/components/ui/button";
import { ChartBar, PackagePlus } from "lucide-react";
import AddProduct from "./product-add";

export default function ProductHeader() {
  return (
    <div className="flex items-center  justify-between">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <PackagePlus />
        <h1 className="text-3xl"> Product</h1>
      </div>

      <div className="flex items-center">
        {/* <AddCategory /> */}
        <AddProduct />
      </div>
    </div>
  );
}
