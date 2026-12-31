"use client";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { PaginationMeta } from "@/types/api";
import { Product } from "@/types/product-types";
import {
  ColumnDef,
  flexRender,
  functionalUpdate,
  OnChangeFn,
  PaginationState,
  rowPaginationFeature,
  rowSelectionFeature,
  RowSelectionState,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseAsInteger, useQueryStates } from "nuqs";
import { useState, useTransition } from "react";

export const Tablefeatures = tableFeatures({
  rowPaginationFeature,
  rowSelectionFeature,
});
export type DataTableFeatures = typeof Tablefeatures;
interface DataTableProps<TData extends Product> {
  columns: ColumnDef<DataTableFeatures, TData, any>[];
  data: TData[];
  meta?: PaginationMeta;

  getRowId?: (row: TData) => string; // Pass your row ID getter here
  isLoading?: boolean;
}

export function ProductDataTable<TData extends Product>({
  columns,
  data,
  meta = {
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  getRowId,
  isLoading,
}: DataTableProps<TData>) {
  const router = useRouter();

  const isMobile = useIsMobile();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isPending, startTransition] = useTransition();

  const [{ page, limit }, setQuery] = useQueryStates(
    {
      page: parseAsInteger.withDefault(1),
      limit: parseAsInteger.withDefault(10),
    },
    {
      shallow: false, // re-render server components so data refetches
      history: "push", // same behaviour as your router.push
      startTransition, // drives isPending and keeps the old rows visible
    },
  );

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: Math.max((meta.page ?? 1) - 1, 0),
    pageSize: Math.min(Math.max(meta.limit, 1), 50),
  });

  const handlePaginationChange: OnChangeFn<PaginationState> = (updater) => {
    const next = functionalUpdate(updater, pagination);

    setQuery({
      page: Math.max(next.pageIndex + 1, 1),
      limit: Math.min(Math.max(next.pageSize, 1), 50),
    });
  };

  const table = useTable({
    features: Tablefeatures,
    data,
    columns,
    pageCount: meta.totalPages,
    state: {
      pagination,
      rowSelection,
    },
    getRowId: (row) => String(row.id),
    onPaginationChange: handlePaginationChange,
    onRowSelectionChange: setRowSelection,
    manualPagination: true,
    enableRowSelection: true,
  });
  const hasSelectedRows = Object.keys(rowSelection).some(Boolean);
  const selectedRowLength = Object.keys(rowSelection).length;
  const rows = table.getRowModel().rows;
  return (
    <div>
      {hasSelectedRows && (
        <div
          className={`w-full overflow-hidden rounded-xl bg-gray-200 flex flex-row justify-between items-center px-3 transition-all duration-500 ease-in-out ${
            selectedRowLength > 0
              ? "max-h-16 py-2 mb-2 opacity-100 shadow-md"
              : "max-h-0 py-0 mb-0 opacity-0 shadow-none pointer-events-none"
          }`}
        >
          <div>
            <h1 className="font-bold text-md">
              {selectedRowLength} {selectedRowLength === 1 ? "row" : "rows"}{" "}
              selected
            </h1>
          </div>
          <Button variant="destructive">Delete</Button>
        </div>
      )}

      <div className="rounded-md border ">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No data found
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => {
                const isSelected = Boolean(table.state.rowSelection[row.id]);
                return (
                  <TableRow
                    key={row.id}
                    data-state={isSelected ? "selected" : undefined}
                  >
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-row justify-between items-center mt-2">
        <span className="text-sm">
          Page {meta.page} / {Math.max(meta.totalPages, 1)}{" "}
        </span>
        {/* Navigation Buttons */}
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="icon"
            className="hidden h-8 w-8 lg:flex"
            onClick={() => table.setPageIndex(0)}
            disabled={!meta.hasPreviousPage || isPending}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.previousPage()}
            disabled={!meta.hasPreviousPage || isPending}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => table.nextPage()}
            disabled={!meta.hasNextPage || isPending}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="hidden h-8 w-8 lg:flex"
            onClick={() => table.setPageIndex(meta.totalPages - 1)}
            disabled={!meta.hasNextPage || isPending}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
