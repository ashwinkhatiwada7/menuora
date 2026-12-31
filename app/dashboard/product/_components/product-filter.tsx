"use client";

import { SearchBar } from "@/components/search-bar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Category } from "@/types/category-types";

import { cn } from "cn";
import { Check, Funnel, FunnelX } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { useState } from "react";
const STATUS_OPTIONS = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
] as const;
export const statusOptions = ["all", "active", "inactive"] as const;
export type statusOptionsType = (typeof statusOptions)[number];

interface ProductFilterProps {
  categories: Category[];
}
export default function ProductFilter({ categories }: ProductFilterProps) {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");
  const currentStatus = searchParams.get("status");
  //implement nuqs
  const [status, setStatus] = useQueryState(
    "status",
    parseAsStringLiteral(statusOptions).withDefault("all").withOptions({
      shallow: false,
    }),
  );

  const [category, setCategory] = useQueryState(
    "category",
    parseAsString.withOptions({
      shallow: false,
    }),
  );
  const activeCount = [
    searchParams.get("status"),
    searchParams.get("category"),
  ].filter(Boolean).length;

  return (
    <div className=" flex flex-row justify-around md:justify-start md:gap-2 items-center">
      <SearchBar placeholder="Search products..." />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="relative">
            {open ? <FunnelX /> : <Funnel />}
            {activeCount > 0 && (
              <>
                <span className=" absolute top-[-6] right-[-8] h-5 w-5 rounded-full bg-red-500 text-white font-semibold">
                  {activeCount}
                </span>
              </>
            )}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Filter Products</DialogTitle>
            <DialogDescription>Choose the filter options</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 justify-center">
            {/* status filter */}
            <div className="flex gap-2 flex-col items-start">
              <Label className="font-semibold text-1xl">Status</Label>
              <div className="flex flex-row justify-center gap-2 items-center">
                {STATUS_OPTIONS.map((option) => {
                  const isSelected = currentStatus === option.value;
                  return (
                    <Button
                      className={cn(
                        "h-7 px-3 text-xs transition",
                        !isSelected &&
                          "text-muted-foreground hover:text-foreground",
                      )}
                      onClick={() => {
                        if (currentStatus === option.value) {
                          setStatus(null);
                          return;
                        }
                        setStatus(option.value);
                      }}
                      key={option.value}
                      variant={isSelected ? "default" : "secondary"}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </div>
            </div>
            {/*  category */}
            <div className="flex flex-col items-start gap-2 justify-center">
              <Label className="font-semibold text-1xl">Category</Label>
              <Select
                value={category ?? ""}
                onValueChange={(value) => {
                  setCategory(value || null);
                }}
              >
                <SelectTrigger className=" w-full">
                  <SelectValue placeholder="Select Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {categories.map((item) => {
                      return (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      );
                    })}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
          <FieldGroup className="  w-full flex flex-row justify-end items-center">
            <Button onClick={() => setOpen(false)} className="">
              <Check />
              Done
            </Button>
          </FieldGroup>
        </DialogContent>
      </Dialog>

      {activeCount > 0 && (
        <Button
          onClick={() => {
            setStatus(null);
            setCategory(null);
          }}
          className=""
          variant="destructive"
        >
          Clear
        </Button>
      )}
    </div>
  );
}
