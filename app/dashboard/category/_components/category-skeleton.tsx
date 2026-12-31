"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  Table,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";

export default function CategoryFilterSkeleton() {
  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-start">
      <Skeleton className="h-8 w-80" />
      <div className="flex gap-2">
        <Skeleton className="h-8 w-18" />
        <Skeleton className="h-8 w-18" />
        <Skeleton className="h-8 w-18" />
      </div>
    </div>
  );
}

export function CategoryTableSkeleton() {
  const isMobile = useIsMobile();
  const TABLE_ROWS = 10;

  if (isMobile) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: TABLE_ROWS }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-xs"
          >
            {/* Left: Icon Badge + Name + Slug */}
            <div className="flex items-center gap-3 min-w-0">
              <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>

            {/* Right: Status Switch + Divider + Edit & Delete Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <Skeleton className="h-5 w-9 rounded-full" />
              <div className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
              <div className="flex items-center gap-0.5">
                <Skeleton className="h-8 w-8 rounded-md" />
                <Skeleton className="h-8 w-8 rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            {/* Select Header */}
            <TableHead className="w-10">
              <Skeleton className="h-4 w-4 rounded-xs" />
            </TableHead>
            {/* Icon Header */}
            <TableHead className="w-12">
              <Skeleton className="h-4 w-8" />
            </TableHead>
            {/* Text Columns Header */}
            <TableHead>
              <Skeleton className="h-4 w-24" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-20" />
            </TableHead>
            <TableHead>
              <Skeleton className="h-4 w-16" />
            </TableHead>
            {/* Actions Header */}
            <TableHead className="text-right">
              <Skeleton className="ml-auto h-4 w-16" />
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {Array.from({ length: TABLE_ROWS }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {/* Select Column */}
              <TableCell>
                <Skeleton className="h-4 w-4 rounded-xs" />
              </TableCell>

              {/* Icon Column (h-4 w-4) */}
              <TableCell>
                <Skeleton className="h-4 w-4 rounded-xs" />
              </TableCell>

              {/* Name Text Column */}
              <TableCell>
                <Skeleton className="h-4 w-32" />
              </TableCell>

              {/* Slug Text Column */}
              <TableCell>
                <Skeleton className="h-4 w-24" />
              </TableCell>

              {/* Status / Switch Column */}
              <TableCell>
                <Skeleton className="h-5 w-9 rounded-full" />
              </TableCell>

              {/* Actions Column (Two equal-sized icon buttons in flex) */}
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Skeleton className="h-8 w-8 rounded-md" />
                  <Skeleton className="h-8 w-8 rounded-md" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex justify-between items-center p-2">
        <Skeleton className="w-18 h-8" />
        <div className="flex justify-center items-center gap-1 ">
          <Skeleton className="h-6 w-6" />
          <Skeleton className="h-6 w-6" />

          <Skeleton className="h-6 w-6" />

          <Skeleton className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
