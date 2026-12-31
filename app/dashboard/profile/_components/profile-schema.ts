import z from "zod";

import {
  isSocialLink,
  SOCIAL_PLATFORMS,
  type SocialPlatform,
} from "@/lib/social-platforms";

function optionalText(max: number) {
  return z.string().trim().max(max, `Maximum ${max} characters`);
}

// only http(s) links, so a "javascript:" url can never be saved and rendered
function isHttpUrl(value: string) {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function socialLink(platform: SocialPlatform) {
  const { label, placeholder } = SOCIAL_PLATFORMS[platform];
  return optionalText(255).refine(
    (value) => value === "" || isSocialLink(platform, value),
    `Enter your ${label} link, e.g. ${placeholder}`,
  );
}

const socialsSchema = z.object({
  facebook: socialLink("facebook"),
  instagram: socialLink("instagram"),
  tiktok: socialLink("tiktok"),
});

// every field is optional, an empty value clears it
export const profileFormSchema = z.object({
  tagline: optionalText(255),
  description: optionalText(1000),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?[0-9][0-9 -]{5,18}[0-9])?$/, "Enter a valid phone number"),
  province: optionalText(100),
  district: optionalText(100),
  city: optionalText(100),
  address: optionalText(255),
  staffCount: z
    .string()
    .trim()
    .regex(/^\d{0,5}$/, "Enter a whole number up to 99999"),
  website: optionalText(255).refine(
    (value) => value === "" || isHttpUrl(value),
    "Enter a full link, e.g. https://example.com",
  ),
  socials: socialsSchema,
});

// string = key of a new image in tmp/, null = remove, undefined = unchanged
const imageKey = z.string().trim().min(1).max(500).nullable().optional();

// only the changed fields are sent, on the first save too
export const updateProfileSchema = profileFormSchema
  .extend({
    socials: socialsSchema.partial(),
    logo: imageKey,
    coverImage: imageKey,
  })
  .partial()
  .refine((fields) => Object.keys(fields).length > 0, {
    message: "At least one field must be updated",
  });

export type ProfileFormValues = z.infer<typeof profileFormSchema>;
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
