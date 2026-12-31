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
import { Category } from "@/types/category-types";
import {
  ColumnDef,
  flexRender,
  OnChangeFn,
  PaginationState,
  RowData,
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
  Coffee,
  Trash2,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import EditCategory from "./category-edit";
import CategorySwitch from "./category-switch";
import {
  CAFE_CATEGORY_ICON_MAP,
  CategoryIconKey,
} from "@/utils/category-icons";

export const Tablefeatures = tableFeatures({
  rowPaginationFeature,
  rowSelectionFeature,
});

export type DataTableFeatures = typeof Tablefeatures;

interface DataTableProps<TData extends Category> {
  columns: ColumnDef<DataTableFeatures, TData, any>[];
  data: TData[];
  meta?: PaginationMeta;

  getRowId?: (row: TData) => string; // Pass your row ID getter here
  isLoading?: boolean;
}

export function CategoryDataTable<TData extends Category>({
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
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [isPending, startTransition] = useTransition();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: Math.max((meta.page ?? 1) - 1, 0),
    pageSize: meta.limit,
  });
  console.log(data);

  // 2. Updates local state AND pushes new `?page=...&limit=...` to the URL
  const handlePaginationChange: OnChangeFn<PaginationState> = useCallback(
    (updater) => {
      const next =
        typeof updater === "function" ? updater(pagination) : updater;
      // 2. Update local state cleanly
      setPagination(next);
      const params = new URLSearchParams(searchParams.toString());

      params.set("page", String(Math.max(next.pageIndex + 1, 1)));
      params.set("limit", String(Math.min(Math.max(next.pageSize, 1), 50)));

      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams, pagination],
  );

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
      {/* table */}
      {/* shadcn Table */}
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
        {isMobile ? (
          rows.length === 0 ? (
            <div>no data found</div>
          ) : (
            rows.map((row) => {
              const item = row.original;
              const IconEntry = item.icon
                ? CAFE_CATEGORY_ICON_MAP[item.icon as CategoryIconKey]
                : null;
              const IconComponent = IconEntry?.icon ?? Coffee;
              return (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-xs transition-colors hover:border-primary/30"
                >
                  {/* Left: Icon Badge + Name + Slug */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                        item.isActive
                          ? "border-primary/20 bg-primary/10 text-primary"
                          : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      <IconComponent className="h-5 w-5" />
                    </div>

                    <div className="flex flex-col min-w-0 gap-0.5">
                      <span className="truncate text-sm font-semibold leading-tight text-foreground">
                        {item.name}
                      </span>
                      {item.slug && (
                        <span className="truncate font-mono text-[11px] text-muted-foreground">
                          /{item.slug}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Status Switch + Divider + Edit & Delete Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <CategorySwitch
                      categoryId={String(item.id)}
                      value={item.isActive}
                    />

                    <div
                      className="mx-0.5 h-4 w-px bg-border"
                      aria-hidden="true"
                    />

                    <div className="flex items-center gap-0.5">
                      <EditCategory
                        category={{
                          id: String(item.id),
                          userId: item.userId,
                          name: item.name,
                          icon: item.icon ?? "",
                          isActive: item.isActive,
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${item.name}`}
                        className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })
          )
        ) : (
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
        )}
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
