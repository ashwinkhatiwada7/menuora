"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ResponsiveDialogContent } from "@/components/responsive-dialog-content";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import api, { isApiError } from "@/lib/axios";
import { SOCIAL_PLATFORM_NAMES, SOCIAL_PLATFORMS } from "@/lib/social-platforms";
import type { ApiSuccessResponse } from "@/types/api";
import type { CafeProfile } from "@/types/cafe-types";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_FILE_SIZE,
} from "../../product/_components/product-schema";
import ProfileImageField from "./profile-image-field";
import { profileFormSchema, type ProfileFormValues } from "./profile-schema";
import { SOCIAL_ICONS } from "./social-icons";

type ImageName = "logo" | "coverImage";
// a missing entry means the saved image is unchanged, null means remove it
type ImageChanges = Partial<
  Record<ImageName, { key: string; preview: string } | null>
>;
type TextFieldName = Exclude<
  keyof ProfileFormValues,
  "description" | "socials"
>;

const TEXT_FIELDS: {
  name: TextFieldName;
  label: string;
  placeholder: string;
  inputMode?: "tel" | "numeric" | "url";
}[] = [
  { name: "tagline", label: "Tagline", placeholder: "Coffee made with love" },
  {
    name: "phone",
    label: "Phone",
    placeholder: "98XXXXXXXX",
    inputMode: "tel",
  },
  { name: "province", label: "Province", placeholder: "Bagmati" },
  { name: "district", label: "District", placeholder: "Kathmandu" },
  { name: "city", label: "City", placeholder: "Kathmandu" },
  { name: "address", label: "Address", placeholder: "Street, area" },
  {
    name: "staffCount",
    label: "Staff count",
    placeholder: "Optional",
    inputMode: "numeric",
  },
  {
    name: "website",
    label: "Website",
    placeholder: "https://example.com",
    inputMode: "url",
  },
];

function toFormValues(cafe: CafeProfile | null): ProfileFormValues {
  return {
    tagline: cafe?.tagline ?? "",
    description: cafe?.description ?? "",
    phone: cafe?.phone ?? "",
    province: cafe?.province ?? "",
    district: cafe?.district ?? "",
    city: cafe?.city ?? "",
    address: cafe?.address ?? "",
    staffCount: cafe?.staffCount?.toString() ?? "",
    website: cafe?.website ?? "",
    socials: {
      facebook: cafe?.socials.facebook ?? "",
      instagram: cafe?.socials.instagram ?? "",
      tiktok: cafe?.socials.tiktok ?? "",
    },
  };
}

export default function ProfileEdit({ cafe }: { cafe: CafeProfile | null }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState<ImageName | null>(null);
  const [images, setImages] = useState<ImageChanges>({});
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: toFormValues(cafe),
  });
  const { isDirty, dirtyFields, isSubmitting } = form.formState;

  const isBusy = isSubmitting || uploading !== null;
  const hasChanges = isDirty || Object.keys(images).length > 0;
  const savedImages: Record<ImageName, string | null> = {
    logo: cafe?.logoUrl ?? null,
    coverImage: cafe?.coverImageUrl ?? null,
  };

  function getImageSrc(name: ImageName) {
    const change = images[name];
    if (change === null) return null;
    if (change) return change.preview;
    return savedImages[name]
      ? `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}${savedImages[name]}`
      : null;
  }

  function resetAndSetOpen(open: boolean) {
    Object.values(images).forEach(
      (image) => image && URL.revokeObjectURL(image.preview),
    );
    setImages({});
    form.reset(toFormValues(cafe));
    setIsOpen(open);
  }

  function handleOpenChange(open: boolean) {
    // closing in the middle of an upload or save would lose its result
    if (!isBusy) resetAndSetOpen(open);
  }

  async function handleSelectImage(name: ImageName, file: File) {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Only .jpg, .jpeg, .png, and .webp formats are supported.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Max image size is 1MB.");
      return;
    }

    setUploading(name);
    try {
      const response = await api.post<
        ApiSuccessResponse<{ key: string; url: string }>
      >("/api/s3/upload-url", {
        filename: file.name,
        contentType: file.type,
        contentSize: file.size,
        folder: "tmp", // the profile API copies it to uploads/ on save
      });
      const { key, url } = response.data.data;
      const upload = await fetch(url, {
        method: "PUT",
        body: file,
        signal: AbortSignal.timeout(60_000),
      });
      if (!upload.ok) throw new Error("Upload failed");

      const previous = images[name];
      if (previous) URL.revokeObjectURL(previous.preview);
      setImages((current) => ({
        ...current,
        [name]: { key, preview: URL.createObjectURL(file) },
      }));
    } catch (error) {
      toast.error(
        isApiError(error)
          ? error.message
          : "Could not upload the image. Please try again",
      );
    } finally {
      setUploading(null);
    }
  }

  function handleRemoveImage(name: ImageName) {
    const previous = images[name];
    if (previous) URL.revokeObjectURL(previous.preview);
    setImages((current) => {
      const next = { ...current };
      // first undo a new selection, then remove the saved image
      if (previous || !savedImages[name]) delete next[name];
      else next[name] = null;
      return next;
    });
  }

  async function onSubmit(values: ProfileFormValues) {
    if (!hasChanges || uploading) return;

    // send only what changed, the API creates the profile if there is none
    const { socials, ...fields } = values;
    const body: Record<string, unknown> = Object.fromEntries(
      Object.entries(fields).filter(
        ([key]) => dirtyFields[key as keyof typeof fields],
      ),
    );
    const changedSocials = SOCIAL_PLATFORM_NAMES.filter(
      (platform) => dirtyFields.socials?.[platform],
    );
    if (changedSocials.length > 0) {
      body.socials = Object.fromEntries(
        changedSocials.map((platform) => [platform, socials[platform]]),
      );
    }
    for (const name of ["logo", "coverImage"] as const) {
      const change = images[name];
      if (change !== undefined) body[name] = change?.key ?? null;
    }

    try {
      await api.patch("/api/profile", body);
      toast.success("Profile updated successfully");
      resetAndSetOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
      if (isApiError(error) && error.fieldErrors) {
        Object.entries(error.fieldErrors).forEach(([name, messages]) => {
          if (messages?.length && name.split(".")[0] in values) {
            form.setError(name as keyof ProfileFormValues, {
              type: "manual",
              message: messages[0],
            });
          }
        });
      }
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>
        <Button size="icon" aria-label="Edit profile">
          <Pen />
        </Button>
      </SheetTrigger>
      <ResponsiveDialogContent onInteractOutside={(e) => e.preventDefault()}>
        <SheetHeader>
          <SheetTitle>{cafe ? "Edit profile" : "Set up profile"}</SheetTitle>
          <SheetDescription>
            All fields are optional. Empty fields are not shown.
          </SheetDescription>
        </SheetHeader>

        <form
          id="profile-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-1"
        >
          <FieldGroup>
            <ProfileImageField
              id="profile-cover"
              label="Cover image"
              src={getImageSrc("coverImage")}
              previewClassName="h-32"
              isUploading={uploading === "coverImage"}
              disabled={isBusy}
              onSelect={(file) => handleSelectImage("coverImage", file)}
              onRemove={() => handleRemoveImage("coverImage")}
            />
            <ProfileImageField
              id="profile-logo"
              label="Logo"
              src={getImageSrc("logo")}
              previewClassName="h-28 max-w-28"
              isUploading={uploading === "logo"}
              disabled={isBusy}
              onSelect={(file) => handleSelectImage("logo", file)}
              onRemove={() => handleRemoveImage("logo")}
            />
          </FieldGroup>

          <div className="grid gap-5 sm:grid-cols-2">
            {TEXT_FIELDS.map(({ name, label, placeholder, inputMode }) => (
              <Controller
                key={name}
                name={name}
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={`profile-${name}`}>{label}</FieldLabel>
                    <Input
                      {...field}
                      id={`profile-${name}`}
                      placeholder={placeholder}
                      inputMode={inputMode}
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ))}
          </div>

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="profile-description">
                  Description
                </FieldLabel>
                <Textarea
                  {...field}
                  id="profile-description"
                  placeholder="Tell customers about your cafe..."
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <div className="flex flex-col gap-4 border-t pt-5">
            <h3 className="font-medium">Social links</h3>
            {SOCIAL_PLATFORM_NAMES.map((platform) => {
              const { label, placeholder } = SOCIAL_PLATFORMS[platform];
              const Icon = SOCIAL_ICONS[platform];
              return (
                <Controller
                  key={platform}
                  name={`socials.${platform}`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={`profile-${platform}`}>
                        {label}
                      </FieldLabel>
                      <div className="relative">
                        <Icon
                          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <Input
                          {...field}
                          id={`profile-${platform}`}
                          className="pl-9"
                          placeholder={placeholder}
                          inputMode="url"
                          aria-invalid={fieldState.invalid}
                        />
                      </div>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              );
            })}
          </div>
        </form>

        <SheetFooter className="flex-row">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            disabled={isBusy}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="profile-form"
            className="flex-1"
            disabled={isBusy || !hasChanges}
          >
            {isSubmitting ? (
              <>
                <Spinner /> Saving
              </>
            ) : (
              "Save"
            )}
          </Button>
        </SheetFooter>
      </ResponsiveDialogContent>
    </Sheet>
  );
}
