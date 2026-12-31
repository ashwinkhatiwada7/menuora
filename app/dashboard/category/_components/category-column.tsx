"use client";
"use client";

import { createColumnHelper, Subscribe } from "@tanstack/react-table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { DataTableFeatures } from "./category-datatable";
import { CAFE_CATEGORY_ICON_MAP } from "@/utils/category-icons";
import CategorySwitch from "./category-switch";
import EditCategory from "./category-edit";
import DeleteCategory from "./category-delete";

export type Category = {
  id: string;
  userId: string;
  name: string;
  slug: string;
  icon: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

const columnHelper = createColumnHelper<DataTableFeatures, Category>();

export const categoryColumns = columnHelper.columns([
  // 1. Row Selection Checkbox Column
  columnHelper.display({
    id: "select",
    header: ({ table }) => (
      <Subscribe
        source={table.atoms.rowSelection}
        selector={() => ({
          isAllSelected: table.getIsAllPageRowsSelected(),
          isSomeSelected: table.getIsSomePageRowsSelected(),
        })}
      >
        {({ isAllSelected, isSomeSelected }) => (
          <Checkbox
            aria-label="Select all"
            checked={isAllSelected || (isSomeSelected && "indeterminate")}
            onCheckedChange={(value) =>
              table.toggleAllPageRowsSelected(Boolean(value))
            }
          />
        )}
      </Subscribe>
    ),
    cell: ({ row }) => (
      <Subscribe
        source={row.table.atoms.rowSelection}
        selector={(selection) => !!selection[row.id]}
      >
        {(isSelected) => (
          <Checkbox
            aria-label={`Select ${row.original.name}`}
            checked={isSelected}
            disabled={!row.getCanSelect()}
            onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
          />
        )}
      </Subscribe>
    ),
  }),

  // 2. Category Name & Icon
  columnHelper.accessor("name", {
    header: "Name",
    cell: ({ row }) => {
      const { name } = row.original;
      return (
        <div className="flex items-center gap-2 font-medium">
          <span>{name}</span>
        </div>
      );
    },
  }),

  columnHelper.accessor("icon", {
    header: "Icon",
    cell: ({ row }) => {
      const { icon } = row.original;
      const Icon = icon ? CAFE_CATEGORY_ICON_MAP[icon]?.icon : null;
      return (
        <div className="flex items-center gap-2 font-medium">
          {Icon ? (
            <span className="bg-secondary text-secondary-foreground p-1 rounded-2xl">
              <Icon className="h-4 w-4 " />
            </span>
          ) : (
            <span>n/a</span>
          )}
        </div>
      );
    },
  }),

  // 3. Slug
  columnHelper.accessor("slug", {
    header: "Slug",
    cell: (info) => (
      <span className="font-mono text-xs text-muted-foreground">
        {info.getValue()}
      </span>
    ),
  }),

  // 4. Active Status Badge
  columnHelper.accessor("isActive", {
    header: "Status",
    cell: (info) => {
      const isActive = info.getValue();
      const categoryId = info.row.original.id;
      return <CategorySwitch categoryId={categoryId} value={isActive} />;
    },
  }),

  // 5. Created At (Safely handles both Date objects and JSON ISO strings)
  columnHelper.display({
    id: "actions",
    header: "Actions",
    cell: (info) => {
      const category = info.row.original;
      return (
        <div className="flex flex-row justify-start items-center gap-2 ">
          <EditCategory category={category} />
          <DeleteCategory categoryId={category.id} />
        </div>
      );
    },
  }),
]);
