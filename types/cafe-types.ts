import type { CafeSocials } from "@/lib/social-platforms";

export type CafeProfile = {
  description: string | null;
  tagline: string | null;
  logoUrl: string | null;
  coverImageUrl: string | null;
  phone: string | null;
  province: string | null;
  district: string | null;
  city: string | null;
  address: string | null;
  staffCount: number | null;
  website: string | null;
  socials: CafeSocials;
};
