"use client";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  Sheet,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  CAFE_CATEGORY_ICON_MAP,
  CategoryIconKey,
} from "@/utils/category-icons";
import { Pen } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { updateCategorySchema, UpdateCategoryValues } from "./category-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import api, { isApiError } from "@/lib/axios";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { ApiSuccessResponse } from "@/types/api";
import { ResponsiveDialogContent } from "@/components/responsive-dialog-content";

export interface EditCategoryProps {
  category: {
    id: string; // Change to number if your schema uses integer IDs
    name: string;
    icon?: CategoryIconKey | "" | null;
    isActive: boolean;
    userId: string;
  };
}
export default function EditCategory({ category }: EditCategoryProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const form = useForm<UpdateCategoryValues>({
    resolver: zodResolver(updateCategorySchema),
    defaultValues: {
      name: category.name,
      icon: category.icon ?? "",
    },
  });

  const selectedIcon = form.watch("icon");
  function handleToggleIcon(icon: CategoryIconKey) {
    const nextValue = selectedIcon === icon ? "" : icon;
    form.setValue("icon", nextValue, { shouldDirty: true });
  }

  const { isDirty, dirtyFields } = form.formState;

  async function onSubmit(values: UpdateCategoryValues) {
    if (!isDirty || isLoading) return;

    setIsLoading(true);
    try {
      // Build payload with `id` + only the fields that actually changed
      const changedPayload: Partial<UpdateCategoryValues> = {
        ...(dirtyFields.name ? { name: values.name } : {}),
        ...(dirtyFields.icon ? { icon: values.icon } : {}),
        ...(dirtyFields.isActive ? { isActive: values.isActive } : {}),
      };

      const response = await api.patch<ApiSuccessResponse<{ name: string }>>(
        `/api/category/${category.id}`,
        changedPayload,
      );
      const result = (await response).data;
      router.refresh();
      setIsOpen(false);
      toast.success(`Category ${result.data.name} updated successfully`);
    } catch (error: any) {
      console.log(error);
      if (isApiError(error)) {
        toast.error(error.message);
        const fieldErrors = error.fieldErrors;
        if (fieldErrors) {
          Object.entries(fieldErrors).forEach(([name, message]) => {
            if (message && message.length > 0) {
              form.setError(name as keyof UpdateCategoryValues, {
                type: "manual",
                message: message[0],
              });
            }
          });
        }
        return;
      }
      toast.error(error?.message || "Something Went Wrong");
    } finally {
      setIsLoading(false);
    }
  }
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button size={isMobile ? "icon-xs" : "icon-sm"}>
          <Pen />
        </Button>
      </SheetTrigger>
      <ResponsiveDialogContent onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Edit Category Info</SheetTitle>
          <SheetDescription>
            Update the details below for {category.name}.
          </SheetDescription>
        </SheetHeader>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4 px-4"
        >
          {/* Name Field */}
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="edit-name">Name</FieldLabel>
                  <Input
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter category name"
                    {...field}
                    value={field.value ?? ""}
                    id="edit-name"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          {/* Icon Picker Field */}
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
                            className={`h-8 w-8 rounded-md p-1 hover:bg-primary hover:text-primary-foreground ${
                              isSelected
                                ? "bg-primary text-primary-foreground"
                                : ""
                            }`}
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
              disabled={isLoading || !isDirty}
              type="button"
              variant="default"
            >
              {isLoading ? (
                <span className="flex gap-2">
                  <Spinner /> Updating
                </span>
              ) : (
                "Update"
              )}
            </Button>
          </FieldGroup>
        </SheetFooter>
      </ResponsiveDialogContent>
    </Sheet>
  );
}
