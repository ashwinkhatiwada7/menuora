import {
  ArrowUpRight,
  Building2,
  Globe,
  Map as MapIcon,
  MapPin,
  Navigation,
  Phone,
  Store,
  Users,
} from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import type { ComponentType } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SOCIAL_PLATFORM_NAMES, SOCIAL_PLATFORMS } from "@/lib/social-platforms";
import { ErrorMessage } from "@/utils/error-message";
import { getProfileForCurrentUser } from "../data/profile";
import ProfileEdit from "./profile-edit";
import { SOCIAL_ICONS } from "./social-icons";

type Icon = ComponentType<{ className?: string }>;

// "https://www.instagram.com/mycafe/" -> "instagram.com/mycafe"
function shortUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

// joins the filled parts once, so city and district "Kathmandu" is not repeated
function joinPlace(...parts: (string | null | undefined)[]) {
  return [...new Set(parts.filter(Boolean))].join(", ");
}

function IconCircle({ icon: Icon }: { icon: Icon }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/40 dark:text-primary-foreground">
      <Icon className="size-4.5" aria-hidden="true" />
    </span>
  );
}

// shows nothing when there is no value, and becomes a link when it has an href
function Detail({
  icon,
  label,
  value,
  href,
}: {
  icon: Icon;
  label: string;
  value: string | null | undefined;
  href?: string;
}) {
  if (!value) return null;

  const isExternal = href?.startsWith("http");
  const content = (
    <>
      <IconCircle icon={icon} />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">{label}</span>
        <span className="block font-medium wrap-anywhere">{value}</span>
      </span>
    </>
  );

  if (!href) {
    return <li className="flex items-center gap-3 p-2">{content}</li>;
  }
  return (
    <li>
      <a
        href={href}
        {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
        className="group/link flex items-center gap-3 rounded-lg p-2 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {content}
        <ArrowUpRight
          className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/link:text-foreground"
          aria-hidden="true"
        />
      </a>
    </li>
  );
}

export default async function Profile() {
  let profile;
  try {
    profile = await getProfileForCurrentUser();
  } catch (error) {
    unstable_rethrow(error); // lets redirect("/login") through
    console.error("Could not load profile:", error);
    return <ErrorMessage message="Could not load profile, Please try again" />;
  }

  const { ownerName, cafe } = profile;
  const imageBaseUrl = process.env.NEXT_PUBLIC_CLOUDFRONT_URL;

  const socials = SOCIAL_PLATFORM_NAMES.flatMap((platform) => {
    const url = cafe?.socials[platform];
    return url ? [{ platform, url }] : [];
  });
  const area = joinPlace(cafe?.city, cafe?.district);
  const fullAddress = joinPlace(
    cafe?.address,
    cafe?.city,
    cafe?.district,
    cafe?.province,
  );
  const hasContact = Boolean(cafe?.phone || cafe?.website);
  const hasStaff = cafe?.staffCount != null;
  const isEmpty =
    !cafe?.tagline &&
    !cafe?.description &&
    !hasContact &&
    !hasStaff &&
    !fullAddress &&
    socials.length === 0;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <Card className="gap-0 py-0">
        {/* cover */}
        <div className="relative h-44 w-full bg-linear-to-br from-primary/70 via-primary/40 to-primary/15 sm:h-60 md:h-80">
          {cafe?.coverImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`${imageBaseUrl}${cafe.coverImageUrl}`}
              alt={`${ownerName} cover`}
              className="size-full object-cover"
            />
          )}
          <div className="absolute top-3 right-3 rounded-lg shadow-md">
            <ProfileEdit cafe={cafe} />
          </div>
        </div>

        {/* logo overlapping the cover, with name, tagline and key facts */}
        <div className="flex flex-col items-center gap-3 px-4 pb-6 text-center md:flex-row md:items-start md:gap-5 md:px-8 md:text-left">
          <Avatar className="-mt-16 size-32 border-4 border-card bg-card shadow-md after:hidden md:-mt-12 md:size-40">
            {cafe?.logoUrl && (
              <AvatarImage
                src={`${imageBaseUrl}${cafe.logoUrl}`}
                alt={`${ownerName} logo`}
              />
            )}
            <AvatarFallback>
              <Store className="size-12" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
          <div className="flex max-w-full min-w-0 flex-1 flex-col items-center gap-2 md:items-start md:pt-5">
            <h1 className="max-w-full text-2xl font-bold tracking-tight wrap-anywhere md:text-3xl">
              {ownerName}
            </h1>
            {cafe?.tagline && (
              <p className="max-w-full text-base wrap-anywhere text-muted-foreground">
                {cafe.tagline}
              </p>
            )}
            {(area || hasStaff) && (
              <div className="flex max-w-full flex-wrap justify-center gap-2 md:justify-start">
                {area && (
                  <Badge
                    variant="secondary"
                    className="h-auto max-w-full shrink py-1 whitespace-normal"
                  >
                    <MapPin aria-hidden="true" />
                    <span className="min-w-0 wrap-anywhere">{area}</span>
                  </Badge>
                )}
                {hasStaff && (
                  <Badge variant="secondary" className="h-auto py-1">
                    <Users aria-hidden="true" />
                    {cafe.staffCount} staff
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {isEmpty && (
        <Card className="items-center border-2 border-dashed px-4 py-10 text-center ring-0">
          <IconCircle icon={Store} />
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-medium">
              Tell customers about your cafe
            </h2>
            <p className="text-muted-foreground">
              Use the edit button on the cover to add your details.
            </p>
          </div>
        </Card>
      )}

      {cafe && !isEmpty && (
        <div className="grid gap-4 md:grid-cols-2">
          {cafe.description && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>About</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="max-w-prose text-base leading-relaxed wrap-anywhere whitespace-pre-line">
                  {cafe.description}
                </p>
              </CardContent>
            </Card>
          )}

          {hasContact && (
            <Card className={fullAddress ? undefined : "md:col-span-2"}>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="px-2">
                <ul className="flex flex-col gap-1">
                  <Detail
                    icon={Phone}
                    label="Phone"
                    value={cafe.phone}
                    href={`tel:${cafe.phone?.replace(/[^\d+]/g, "")}`}
                  />
                  <Detail
                    icon={Globe}
                    label="Website"
                    value={cafe.website && shortUrl(cafe.website)}
                    href={cafe.website ?? undefined}
                  />
                </ul>
              </CardContent>
            </Card>
          )}

          {fullAddress && (
            <Card className={hasContact ? undefined : "md:col-span-2"}>
              <CardHeader>
                <CardTitle>Location</CardTitle>
                <CardAction>
                  <Button asChild variant="outline" size="sm">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MapPin aria-hidden="true" />
                      View on map
                    </a>
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="px-2">
                <ul className="grid gap-1 sm:grid-cols-2">
                  <Detail icon={MapPin} label="Address" value={cafe.address} />
                  <Detail icon={Building2} label="City" value={cafe.city} />
                  <Detail
                    icon={Navigation}
                    label="District"
                    value={cafe.district}
                  />
                  <Detail
                    icon={MapIcon}
                    label="Province"
                    value={cafe.province}
                  />
                </ul>
              </CardContent>
            </Card>
          )}

          {socials.length > 0 && (
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Social links</CardTitle>
              </CardHeader>
              <CardContent className="px-2">
                <ul className="grid gap-1 md:grid-cols-3">
                  {socials.map(({ platform, url }) => (
                    <Detail
                      key={platform}
                      icon={SOCIAL_ICONS[platform]}
                      label={SOCIAL_PLATFORMS[platform].label}
                      value={shortUrl(url)}
                      href={url}
                    />
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
