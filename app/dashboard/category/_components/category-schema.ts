import { CAFE_CATEGORY_ICON_KEYS } from "@/utils/category-icons";
import z from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(50, { message: "Name must be less than 50 characters" })
    .regex(/^[a-zA-Z0-9 ]+$/, "Only number and aphabets are allowed"),
  icon: z.union([z.enum(CAFE_CATEGORY_ICON_KEYS), z.literal("")]).optional(),
});

export type CreateCategoryValues = z.infer<typeof createCategorySchema>;

// Shared schema for both the Edit Form and the Table Status Switch
export const updateCategorySchema = createCategorySchema
  .extend({
    isActive: z.boolean(),
  })
  .partial()

  .refine(({ ...fields }) => Object.keys(fields).length > 0, {
    message: "At least one field must be updated",
  });

export type UpdateCategoryValues = z.infer<typeof updateCategorySchema>;

//delete category schema

export const deleteCategorySchema = z.object({
  id: z.string().trim().min(1, "ID is required"),
});

export type deleteCategoryType = z.infer<typeof deleteCategorySchema>;
//getall categories
export const categoryFilterQuerySchema = z.object({
  status: z.enum(["active", "inactive"]).optional().catch(undefined),
});
