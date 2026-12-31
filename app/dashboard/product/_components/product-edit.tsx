"use client";

import { Button } from "@/components/ui/button";
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Sheet,
  SheetFooter,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { Product } from "@/types/product-types";
import { cn } from "cn";
import { ImagePlus, Pen, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ACCEPTED_IMAGE_TYPES,
  defaultValues,
  MAX_FILE_SIZE,
  updateProductSchema,
  updateProductValues,
} from "./product-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import api, { isApiError } from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { Category } from "@/types/category-types";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { ResponsiveDialogContent } from "@/components/responsive-dialog-content";

interface ProductEditProps {
  product: Product;
}
function toFormValues(product: Product): updateProductValues {
  return {
    name: product.name ?? "",
    categoryId: product.categoryId ?? "",
    description: product.description ?? "",
    image: undefined,
    highlightText: product.highlightText ?? "",
    badgeText: product.badgeText ?? "",
    regularPrice: product.regularPrice ?? "",
    discountPrice: product.discountPrice ?? "",
    isActive: product.isActive,
    isTodaySpecial: product.isTodaySpecial,
  };
}
export default function ProductEdit({ product }: ProductEditProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Remembers the uploaded file, so retrying a failed save doesn't upload it again
  const [uploadedImage, setUploadedImage] = useState<{
    file: File;
    key: string;
  } | null>(null);
  const router = useRouter();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const form = useForm<updateProductValues>({
    resolver: zodResolver(updateProductSchema),
    defaultValues: toFormValues(product),
  });
  const { isDirty, dirtyFields } = form.formState;

  const imageFile = useWatch({ control: form.control, name: "image" });

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const imageSrc =
    previewUrl ??
    (product.image
      ? `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}${product.image}`
      : null);

  async function loadCategories() {
    setIsCategoriesLoading(true);

    try {
      const { data } = await api.get<ApiSuccessResponse<Category[]>>(
        "/api/category",
        {
          params: { page: 1, limit: 100 },
        },
      );

      setCategories(data.data ?? []);
    } catch (error) {
      toast.error(
        isApiError(error) ? error.message : "Could not load categories",
      );
    } finally {
      setIsCategoriesLoading(false);
    }
  }

  function handleOpenChange(open: boolean) {
    // Don't close and reset the form while a save is in progress
    if (isSubmitting) return;

    setIsOpen(open);
    resetForm();
    if (open) {
      void loadCategories();
    }
  }

  // Only validates. The preview follows the form value, the upload happens in onSubmit.
  function handleImageFile(
    file: File | undefined,
    onChange: (file: File | undefined) => void,
  ) {
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      form.setError("image", {
        type: "manual",
        message: "Only .jpg, .jpeg, .png, and .webp formats are supported.",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      form.setError("image", {
        type: "manual",
        message: "Max image size is 1MB.",
      });
      return;
    }

    onChange(file);
    form.clearErrors("image");
  }

  function resetForm() {
    form.reset(toFormValues(product));
    setUploadedImage(null);
  }

  // Gets a signed URL, uploads the file straight to uploads/ in S3 and returns its key
  async function uploadImage(file: File) {
    const { data } = await api.post<
      ApiSuccessResponse<{ key: string; url: string }>
    >("/api/s3/upload-url", {
      contentType: file.type,
      contentSize: file.size,
    });
    const { key, url } = data.data;

    const uploadResponse = await fetch(url, { method: "PUT", body: file });
    if (!uploadResponse.ok) {
      throw new Error("Failed to upload image");
    }

    return key;
  }

  async function onSubmit(values: updateProductValues) {
    if (!isDirty || isSubmitting) return;
    try {
      setIsSubmitting(true);
      const { image, ...otherFields } = values;

      // Send only the fields that were changed
      const body: Record<string, unknown> = Object.fromEntries(
        (Object.keys(otherFields) as (keyof typeof otherFields)[])
          .filter((key) => dirtyFields[key])
          .map((key) => [key, otherFields[key]]),
      );

      if (image) {
        let imageKey = uploadedImage?.file === image ? uploadedImage.key : null;
        if (!imageKey) {
          imageKey = await uploadImage(image);
          setUploadedImage({ file: image, key: imageKey });
        }
        body.image = imageKey;
      }

      const { data } = await api.patch<ApiSuccessResponse<{ name: string }>>(
        `/api/product/${product.id}`,
        body,
      );
      toast.success(`Product ${data.data.name} updated successfully`);
      resetForm();
      router.refresh();
      setIsOpen(false);
    } catch (error: any) {
      if (isApiError(error)) {
        toast.error(error.message);
        const fieldErrors = error.fieldErrors;
        if (fieldErrors) {
          Object.entries(fieldErrors).forEach(([name, message]) => {
            if (message && message.length > 0) {
              form.setError(name as keyof updateProductValues, {
                type: "manual",
                message: message[0],
              });
            }
          });
        }
        return;
      }
      // No answer from the server, so the save may have worked.
      // Upload again on retry instead of reusing the key.
      setUploadedImage(null);
      toast.error(error?.message || "Something Went Wrong");
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button size={isMobile ? "icon-xs" : "icon-sm"}>
          <Pen />
        </Button>
      </SheetTrigger>
      <ResponsiveDialogContent onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Edit Product</SheetTitle>
          <SheetDescription> Edit the details of the product</SheetDescription>
        </SheetHeader>
        <form
          id="product-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4"
        >
          <FieldGroup>
            <Controller
              name="image"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-image">Image</FieldLabel>

                  {imageSrc && (
                    <div className="relative h-60 w-full overflow-hidden rounded-lg border bg-muted">
                      <img
                        src={imageSrc}
                        alt="Product preview"
                        className="h-full w-full object-cover"
                      />
                      {previewUrl && (
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon-sm"
                          className="absolute top-2 right-2"
                          disabled={isSubmitting}
                          onClick={() => {
                            field.onChange(undefined);
                            form.clearErrors("image");
                          }}
                          aria-label="Remove image"
                        >
                          <X />
                        </Button>
                      )}
                    </div>
                  )}

                  <div className="relative">
                    <input
                      id="product-image"
                      type="file"
                      disabled={isSubmitting}
                      accept={ACCEPTED_IMAGE_TYPES.join(",")}
                      aria-invalid={fieldState.invalid}
                      className="peer sr-only"
                      onChange={(event) => {
                        handleImageFile(
                          event.target.files?.[0],
                          field.onChange,
                        );
                        event.target.value = "";
                      }}
                    />
                    <label
                      htmlFor="product-image"
                      className={cn(
                        "group flex w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 text-center text-foreground transition-colors hover:border-primary hover:bg-primary/10 peer-focus-visible:border-primary peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-disabled:pointer-events-none peer-disabled:opacity-60 peer-aria-invalid:border-destructive peer-aria-invalid:bg-destructive/5",
                        imageSrc
                          ? "gap-2 px-4 py-2.5"
                          : "flex-col gap-3 px-4 py-7",
                      )}
                    >
                      <span
                        className={cn(
                          "flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110",
                          imageSrc ? "size-7" : "size-12",
                        )}
                      >
                        <ImagePlus
                          className={imageSrc ? "size-4" : "size-6"}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          {imageSrc ? "Change image" : "Choose product image"}
                        </span>
                        {!imageSrc && (
                          <span className="text-xs text-muted-foreground">
                            JPG, PNG or WEBP, up to 1 MB
                          </span>
                        )}
                      </span>
                    </label>
                  </div>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-name">Name</FieldLabel>
                  <Input
                    id="product-name"
                    placeholder="Enter product name"
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="categoryId"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-category">Category</FieldLabel>
                  <Select
                    value={field.value}
                    defaultValue={field.value}
                    onValueChange={field.onChange}
                    disabled={isCategoriesLoading}
                  >
                    <SelectTrigger
                      id="product-category"
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue
                        placeholder={
                          isCategoriesLoading
                            ? "Loading categories..."
                            : "Select a category"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="p-2">
                      {categories.length === 0 ? (
                        <SelectItem value="no-categories" disabled>
                          {isCategoriesLoading
                            ? "Loading..."
                            : "No categories found"}
                        </SelectItem>
                      ) : (
                        categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-description">
                    Description
                  </FieldLabel>
                  <Textarea
                    id="product-description"
                    placeholder="Describe the product..."
                    rows={3}
                    aria-invalid={fieldState.invalid}
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="highlightText"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-highlight">
                      Highlight text
                    </FieldLabel>
                    <Input
                      id="product-highlight"
                      placeholder="e.g. Made fresh daily"
                      aria-invalid={fieldState.invalid}
                      {...field}
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="badgeText"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-badge">Badge text</FieldLabel>
                    <Input
                      id="product-badge"
                      placeholder="e.g. Bestseller"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>

          <FieldGroup>
            <div className="grid grid-cols-2 gap-3">
              <Controller
                name="regularPrice"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="regular-price">
                      Regular price
                    </FieldLabel>
                    <Input
                      id="regular-price"
                      inputMode="decimal"
                      placeholder="0.00"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="discountPrice"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="discounted-price">
                      Discounted price
                    </FieldLabel>
                    <Input
                      id="discounted-price"
                      inputMode="decimal"
                      placeholder="Optional"
                      aria-invalid={fieldState.invalid}
                      {...field}
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </form>
        <SheetFooter className="flex flex-row gap-2">
          <Button
            type="button"
            variant="outline"
            className="basis-1/2"
            disabled={isSubmitting}
            onClick={() => {
              setIsOpen(false);
              resetForm();
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={form.handleSubmit(onSubmit)}
            type="button"
            disabled={isSubmitting || !isDirty}
            form="product-form"
            className="basis-1/2"
          >
            {isSubmitting ? (
              <span>
                <Spinner /> Saving
              </span>
            ) : (
              "Save"
            )}
          </Button>
        </SheetFooter>
      </ResponsiveDialogContent>
    </Sheet>
  );
}
