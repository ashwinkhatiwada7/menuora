import { DefaultValues } from "react-hook-form";
import z from "zod";

export const MAX_FILE_SIZE = 1 * 1024 * 1024; // 5MB in bytes

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const PRICE_PATTERN = /^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/;
const PRICE_MESSAGE =
  "Must be 0 or greater, up to 8 digits and 2 decimal places (e.g., 1250.50).";
//reusable refine validation for discount
const isValidDiscount = (data: {
  regularPrice?: string;
  discountPrice?: string;
}) =>
  !data.discountPrice ||
  !data.regularPrice ||
  Number(data.discountPrice) <= Number(data.regularPrice);
const discountError = {
  message: "Discount price must be less than or equal to regular price",
  path: ["discountPrice"],
};

export const baseProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(50, { message: "Name must be less than 50 characters" })
    .regex(/^[a-zA-Z0-9 ]+$/, "Only letters and numbers are allowed"),

  categoryId: z.uuid("Invalid category id"),

  description: z.string().trim().max(500, "Maximum 500 characters").optional(),

  image: z
    .file({ error: "Image is required" })
    .min(1, { error: "File cannot be empty." })
    .max(MAX_FILE_SIZE, { error: "Max image size is 1MB." })
    .mime(ACCEPTED_IMAGE_TYPES, {
      error: "Only .jpg, .jpeg, .png, and .webp formats are supported.",
    }),

  highlightText: z.string().trim().max(60, "Maximum 60 characters").optional(),

  badgeText: z.string().trim().max(20, "Maximum 20 characters"),

  regularPrice: z.string().trim().regex(PRICE_PATTERN, PRICE_MESSAGE),

  discountPrice: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || PRICE_PATTERN.test(value),
      PRICE_MESSAGE,
    ),
});

export const createProductSchema = baseProductSchema.refine(
  isValidDiscount,
  discountError,
);

export const serverProductSchema = baseProductSchema
  .omit({
    image: true,
  })
  .extend({
    image: z.string().trim().min(1, "Image Key is required"),
  })
  .refine(isValidDiscount, discountError);

export type ServerProductValues = z.infer<typeof serverProductSchema>;

export type CreateProductValues = z.infer<typeof createProductSchema>;

export const productFilterStatusSchema = z.object({
  status: z.enum(["active", "inactive"]).optional().catch(undefined),
});

//for patch schema
export const updateProductSchema = baseProductSchema
  .extend({
    isActive: z.boolean(),
    isTodaySpecial: z.boolean(),
  })
  .partial()
  .refine(({ ...fields }) => Object.keys(fields).length > 0, {
    message: "At least one field must be updated",
  })
  .refine(isValidDiscount, discountError);

export const serverUpdateProductSchema = baseProductSchema
  .omit({
    image: true,
  })
  .extend({
    image: z.string().trim().optional(),
    isActive: z.boolean(),
    isTodaySpecial: z.boolean(),
  })
  .partial()
  .refine(({ ...fields }) => Object.keys(fields).length > 0, {
    message: "At least one field must be updated",
  })
  .refine(isValidDiscount, discountError);

export type updateProductValues = z.infer<typeof updateProductSchema>;
export type serverUpdateProductValues = z.infer<
  typeof serverUpdateProductSchema
>;

export const defaultValues: DefaultValues<CreateProductValues> = {
  name: "",
  categoryId: "",
  description: "",
  image: undefined,
  highlightText: "",
  badgeText: "",
  regularPrice: "",
  discountPrice: "",
};
