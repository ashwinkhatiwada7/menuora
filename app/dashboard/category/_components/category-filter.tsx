"use client";
import { SearchBar } from "@/components/search-bar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
] as const;

export const statusOptions = ["all", "active", "inactive"] as const;
export type statusOptionsType = (typeof statusOptions)[number];

export default function CategoryFilter() {
  const searchParams = useSearchParams();
  const currentStatus = searchParams.get("status");
  //implement nuqs
  const [status, setStatus] = useQueryState(
    "status",
    parseAsStringLiteral(statusOptions).withDefault("all").withOptions({
      shallow: false,
    }),
  );

  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-start">
      <SearchBar placeholder="Search categories..." />
      <div className="flex gap-2">
        {STATUS_OPTIONS.map((option) => {
          const isSelected = currentStatus === option.value;
          return (
            <Button
              className={cn(
                "h-7 px-3 text-xs transition",
                !isSelected && "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => setStatus(option.value)}
              key={option.value}
              variant={isSelected ? "default" : "secondary"}
            >
              {option.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
