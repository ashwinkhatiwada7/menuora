"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, type DefaultValues, useForm } from "react-hook-form";
import { toast, Toaster } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import api, { isApiError } from "@/lib/axios";
import { ApiSuccessResponse } from "@/types/api";
import { Category } from "@/types/category-types";

import {
  ACCEPTED_IMAGE_TYPES,
  createProductSchema,
  MAX_FILE_SIZE,
  updateProductValues,
  type CreateProductValues,
} from "./product-schema";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";
import { ResponsiveDialogContent } from "@/components/responsive-dialog-content";

const defaultValues: DefaultValues<CreateProductValues> = {
  name: "",
  categoryId: "",
  description: "",
  image: undefined,
  highlightText: "",
  badgeText: "",
  regularPrice: "",
  discountPrice: "",
};

export default function AddProduct() {
  const [isOpen, setIsOpen] = useState(false);
  // Remembers the uploaded file, so retrying a failed save doesn't upload it again
  const [uploadedImage, setUploadedImage] = useState<{
    file: File;
    key: string;
  } | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const form = useForm<CreateProductValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues,
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function updatePreview(file: File | undefined) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  async function loadCategories() {
    setIsCategoriesLoading(true);

    try {
      const { data } = await api.get<ApiSuccessResponse<Category[]>>(
        "/api/category",
        {
          params: { page: 1, limit: 100, status: "active" },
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

  function resetForm() {
    form.reset(defaultValues);
    updatePreview(undefined);
    setUploadedImage(null);
  }

  function handleOpenChange(open: boolean) {
    // Don't close and reset the form while a save is in progress
    if (isSubmitting) return;

    setIsOpen(open);

    if (open) {
      void loadCategories();
    } else {
      resetForm();
    }
  }

  // Only validates and previews. The upload happens in onSubmit.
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
    updatePreview(file);
    form.clearErrors("image");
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

  async function onSubmit(values: CreateProductValues) {
    try {
      setIsSubmitting(true);
      const { image, ...otherFields } = values;

      let imageKey = uploadedImage?.file === image ? uploadedImage.key : null;
      if (!imageKey) {
        imageKey = await uploadImage(image);
        setUploadedImage({ file: image, key: imageKey });
      }

      const { data } = await api.post<ApiSuccessResponse<{ name: string }>>(
        "/api/product",
        {
          ...otherFields,
          image: imageKey,
        },
      );
      toast.success(`Product ${data.data.name} created successfully`);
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
              form.setError(name as keyof CreateProductValues, {
                type: "manual",
                message: message[0],
              });
            }
          });
        }
      } else {
        // No answer from the server, so the save may have worked.
        // Upload again on retry instead of sharing one image between products.
        setUploadedImage(null);
        toast.error(error.message || "Something went wrong");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button size="lg">Add</Button>
      </SheetTrigger>
      <ResponsiveDialogContent onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>Create a new product</SheetTitle>
          <SheetDescription>
            Fill in the details below to create a new product.
          </SheetDescription>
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

                  {previewUrl && (
                    <div className="relative h-60 w-full overflow-hidden rounded-lg border bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Product preview"
                        className="h-full w-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        disabled={isSubmitting}
                        className="absolute top-2 right-2"
                        onClick={() => {
                          field.onChange(undefined);
                          updatePreview(undefined);
                          form.clearErrors("image");
                        }}
                        aria-label="Remove image"
                      >
                        <X />
                      </Button>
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
                        previewUrl
                          ? "gap-2 px-4 py-2.5"
                          : "flex-col gap-3 px-4 py-7",
                      )}
                    >
                      <span
                        className={cn(
                          "flex shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110",
                          previewUrl ? "size-7" : "size-12",
                        )}
                      >
                        <ImagePlus
                          className={previewUrl ? "size-4" : "size-6"}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">
                          {previewUrl ? "Change image" : "Choose product image"}
                        </span>
                        {!previewUrl && (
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
                    value={field.value ?? ""}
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
            disabled={isSubmitting}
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
