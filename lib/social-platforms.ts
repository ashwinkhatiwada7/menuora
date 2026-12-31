// The one list of supported platforms, shared by the form, the API and the menu
export const SOCIAL_PLATFORMS = {
  facebook: {
    label: "Facebook",
    placeholder: "https://facebook.com/yourcafe",
    hosts: ["facebook.com", "fb.com"],
  },
  instagram: {
    label: "Instagram",
    placeholder: "https://instagram.com/yourcafe",
    hosts: ["instagram.com"],
  },
  tiktok: {
    label: "TikTok",
    placeholder: "https://tiktok.com/@yourcafe",
    hosts: ["tiktok.com"],
  },
};

export type SocialPlatform = keyof typeof SOCIAL_PLATFORMS;
// a platform that is not added has no key
export type CafeSocials = Partial<Record<SocialPlatform, string>>;

export const SOCIAL_PLATFORM_NAMES = Object.keys(
  SOCIAL_PLATFORMS,
) as SocialPlatform[];

// true for an https page on the platform's website or its subdomains (www., m.)
export function isSocialLink(platform: SocialPlatform, value: string) {
  try {
    const { protocol, hostname, pathname } = new URL(value);
    return (
      protocol === "https:" &&
      pathname.length > 1 &&
      SOCIAL_PLATFORMS[platform].hosts.some(
        (host) => hostname === host || hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}
