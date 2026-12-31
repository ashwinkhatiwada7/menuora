import { z } from "zod";

export const REFERRAL_SOURCES = [
  "Google Search",
  "Youtube",
  "Friend",
  "Blog",
  "Facebook",
  "Instagram",
  "Friend or Colleague",
  "Tiktok",
  "Cafe",
  "Community",
  "Online Ad",
  "Other",
];

export const BUSINESS_TYPES = [
  "E-commerce",
  "SaaS / Software",
  "Agency / Consulting",
  "Freelancer / Creator",
  "Local Business",
  "Other",
];

export const onboardingSchema = z.object({
  referralSource: z.enum(REFERRAL_SOURCES, {
    error: "Please select a option",
  }),
  businessType: z.enum(BUSINESS_TYPES, {
    error: "Please select a business type",
  }),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must be at most 20 characters")
    .regex(
      /^[a-z0-9_]+$/,
      "Only lowercase letters, numbers, and underscores allowed",
    ),
});

export type OnboardingValues = z.infer<typeof onboardingSchema>;
