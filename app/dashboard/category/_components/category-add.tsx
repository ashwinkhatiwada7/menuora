"use client";
import { Button } from "@/components/ui/button";
import {
  SheetTrigger,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Sheet,
  SheetFooter,
} from "@/components/ui/sheet";
import { ResponsiveDialogContent } from "@/components/responsive-dialog-content";

import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { createCategorySchema, CreateCategoryValues } from "./category-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CAFE_CATEGORY_ICON_MAP,
  CategoryIconKey,
} from "@/utils/category-icons";
import api, { isApiError } from "@/lib/axios";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import { ApiSuccessResponse } from "@/types/api";

export default function AddCategory() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm<CreateCategoryValues>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: "",
      icon: "",
    },
  });
  const selectedIcon = form.watch("icon");
  function handleToggleIcon(icon: CategoryIconKey) {
    const nextvalue = selectedIcon === icon ? "" : icon;
    form.setValue("icon", nextvalue);
  }

  async function onSubmit(values: CreateCategoryValues) {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const response = api.post<ApiSuccessResponse<{ name: string }>>(
        "/api/category",
        values,
      );
      const result = (await response).data;

      setIsOpen(false);
      toast.success(`Category ${result.data.name} created successfully`);
      form.reset();
      router.refresh();
    } catch (error: any) {
      if (isApiError(error)) {
        toast.error(error.message);
        const fieldErrors = error.fieldErrors;
        if (fieldErrors) {
          Object.entries(fieldErrors).forEach(([name, message]) => {
            if (message && message.length > 0) {
              form.setError(name as keyof CreateCategoryValues, {
                type: "manual",
                message: message[0],
              });
            }
          });
        }
        return;
      }

      toast.error(error?.message || "Something Went Wrong!");
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button size={"lg"}>Add</Button>
      </SheetTrigger>
      <ResponsiveDialogContent onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Create a new category</SheetTitle>
          <SheetDescription>
            Fill in the details below to create a new category.
          </SheetDescription>
        </SheetHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-1"
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter category name"
                    {...field}
                    id="name"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <FieldGroup>
            <Controller
              name="icon"
              control={form.control}
              render={({ field, fieldState }) => (
                <div className="flex flex-col gap-2">
                  <Label className="text-sm font-medium text-foreground">
                    Icon
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(CAFE_CATEGORY_ICON_MAP).map(
                      ([name, { icon: Icon }]) => {
                        const isSelected = field.value === name;
                        return (
                          <Button
                            key={name}
                            type="button"
                            variant="outline"
                            className={`h-8 w-8 rounded-md p-1 hover:bg-primary hover:text-primary-foreground   ${isSelected ? "bg-primary text-primary-foreground" : ""}`}
                            onClick={() =>
                              handleToggleIcon(name as CategoryIconKey)
                            }
                            size="icon"
                          >
                            <Icon className="h-4 w-4" />
                          </Button>
                        );
                      },
                    )}
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </div>
                </div>
              )}
            />
          </FieldGroup>
        </form>
        <SheetFooter>
          <FieldGroup className="flex flex-row justify-around gap-2">
            <Button
              onClick={() => {
                form.reset();
                setIsOpen(false);
              }}
              className="basis-1/2"
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              className="basis-1/2"
              disabled={isLoading}
              type="button"
              variant="default"
            >
              {isLoading ? (
                <span className="flex gap-2">
                  <Spinner /> Saving
                </span>
              ) : (
                "Save"
              )}
            </Button>
          </FieldGroup>
        </SheetFooter>
      </ResponsiveDialogContent>
    </Sheet>
  );
}
