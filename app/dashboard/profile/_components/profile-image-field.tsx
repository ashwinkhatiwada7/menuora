"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ACCEPTED_IMAGE_TYPES } from "../../product/_components/product-schema";

interface ProfileImageFieldProps {
  id: string;
  label: string;
  src: string | null;
  previewClassName: string;
  isUploading: boolean;
  disabled: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

export default function ProfileImageField({
  id,
  label,
  src,
  previewClassName,
  isUploading,
  disabled,
  onSelect,
  onRemove,
}: ProfileImageFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {src && (
        <div
          className={`relative overflow-hidden rounded-lg border bg-muted ${previewClassName}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={`${label} preview`}
            className="size-full object-cover"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon-sm"
            className="absolute top-1 right-1"
            disabled={disabled}
            onClick={onRemove}
            aria-label={`Remove ${label.toLowerCase()}`}
          >
            <X />
          </Button>
        </div>
      )}
      <Input
        id={id}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        disabled={disabled}
        className="file:mr-2 file:cursor-pointer"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onSelect(file);
        }}
      />
      <FieldDescription>
        {isUploading ? (
          <span className="flex items-center gap-2">
            <Spinner /> Uploading
          </span>
        ) : (
          "JPG, PNG or WEBP up to 1 MB."
        )}
      </FieldDescription>
    </Field>
  );
}
