import type { IconType } from "react-icons";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa6";

import type { SocialPlatform } from "@/lib/social-platforms";

export const SOCIAL_ICONS: Record<SocialPlatform, IconType> = {
  facebook: FaFacebook,
  instagram: FaInstagram,
  tiktok: FaTiktok,
};
