"use client";
import { Button } from "@/components/ui/button";
import { ChartBar } from "lucide-react";
import React from "react";
import AddCategory from "./category-add";

export default function CategoryHeader() {
  return (
    <div className="flex items-center  justify-between">
      <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <ChartBar />
        <h1 className="text-3xl"> Category</h1>
      </div>

      <div className="flex items-center">
        <AddCategory />
      </div>
    </div>
  );
}
