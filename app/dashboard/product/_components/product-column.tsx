"use client";
import { createColumnHelper, Subscribe } from "@tanstack/react-table";
import { DataTableFeatures } from "./product-datatable";
import { Product } from "@/types/product-types";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import ProductEdit from "./product-edit";
import { ProductSwitch, ProductTodaySpecialSwitch } from "./product-switch";
import { Badge } from "@/components/ui/badge";
import ProductView from "./product-view";
import ProductDelete from "./product-delete";

const columnHelper = createColumnHelper<DataTableFeatures, Product>();

export const productColumns = columnHelper.columns([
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

  // 2. Product Name
  columnHelper.accessor("name", {
    header: "Name",
    cell: ({ row }) => {
      const { name, image } = row.original;
      return (
        <div className="flex items-center gap-2 font-medium">
          <Avatar size="lg" className="">
            <AvatarImage
              src={`${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}${image}`}
            />
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
          </Avatar>
          <span>{name}</span>
        </div>
      );
    },
  }),
  // 2. category
  columnHelper.accessor("categoryName", {
    header: "Category",
    cell: (info) => {
      return (
        <span className="font-mono text-xs text-muted-foreground">
          <Badge variant="secondary">{info.getValue()}</Badge>
        </span>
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
  // 3. Slug
  columnHelper.accessor("regularPrice", {
    header: "Regular Price",
    cell: (info) => (
      <span className="font-mono text-xs text-muted-foreground">
        {info.getValue()}
      </span>
    ),
  }),
  // 3. Slug
  columnHelper.accessor("discountPrice", {
    header: "Discounted Price",
    cell: (info) => (
      <span className="font-mono text-xs text-muted-foreground">
        {info.getValue() ?? "0.00"}
      </span>
    ),
  }),

  //status switch

  columnHelper.accessor("isActive", {
    header: "Status",

    cell: (info) => {
      const row = info.row.original;
      return <ProductSwitch productId={row.id} value={row.isActive} />;
    },
  }),
  //isTodaySpecial switch

  columnHelper.accessor("isTodaySpecial", {
    header: "Today Special",

    cell: (info) => {
      const row = info.row.original;
      return (
        <ProductTodaySpecialSwitch
          productId={row.id}
          value={row.isTodaySpecial}
        />
      );
    },
  }),
  //action button
  columnHelper.display({
    id: "action",
    header: "Action",
    cell: (info) => {
      const product = info.row.original;
      return (
        <div className="flex gap-2">
          <ProductView product={product} />
          <ProductEdit product={product} />
          <ProductDelete productId={product.id} />
        </div>
      );
    },
  }),
]);
