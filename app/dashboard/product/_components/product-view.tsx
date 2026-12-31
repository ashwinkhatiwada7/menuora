"use client";

import { useState } from "react";
import { Eye, Flame, Sparkles, Tag, X } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Product } from "@/types/product-types";

interface ProductViewProps {
  product: Product;
}

type BadgePreset = {
  emoji: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  className: string;
};

const BADGE_PRESETS: Record<string, BadgePreset> = {
  hot: {
    emoji: "🔥",
    variant: "destructive",
    className:
      "border-destructive/20 bg-destructive/10 text-destructive backdrop-blur-sm",
  },
  spicy: {
    emoji: "🌶️",
    variant: "destructive",
    className:
      "border-destructive/20 bg-destructive/10 text-destructive backdrop-blur-sm",
  },
  yummy: {
    emoji: "😋",
    variant: "default",
    className: "bg-primary text-primary-foreground",
  },
  healthy: {
    emoji: "🥗",
    variant: "secondary",
    className: "bg-secondary text-secondary-foreground",
  },
  "little oily": {
    emoji: "🍟",
    variant: "outline",
    className: "border-border bg-muted text-foreground",
  },
};

export default function ProductView({ product }: ProductViewProps) {
  const [open, setOpen] = useState(false);

  // regularPrice = original price, discountPrice = discounted amount (deducted from regularPrice)
  const regular = Number(product.regularPrice);
  const discountAmount =
    product.discountPrice !== null && product.discountPrice.trim() !== ""
      ? Number(product.discountPrice)
      : 0;

  const hasDiscount =
    Number.isFinite(regular) &&
    Number.isFinite(discountAmount) &&
    regular > 0 &&
    discountAmount > 0 &&
    discountAmount < regular;

  const actualPrice = hasDiscount ? regular - discountAmount : regular;
  const discountPercent = hasDiscount
    ? Math.round((discountAmount / regular) * 100)
    : 0;

  const badgePreset = product.badgeText
    ? BADGE_PRESETS[product.badgeText.trim().toLowerCase()]
    : undefined;

  const imageUrl = product.image
    ? `${process.env.NEXT_PUBLIC_CLOUDFRONT_URL}${product.image}`
    : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={`View ${product.name}`}
        >
          <Eye />
        </Button>
      </DialogTrigger>

      <DialogContent
        showCloseButton={false}
        className="gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        {/* Hero image */}
        <div className="relative h-56 w-full bg-muted">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={product.name}
              loading="lazy"
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-muted text-5xl font-semibold text-muted-foreground">
              {product.emoji || product.name.charAt(0).toUpperCase()}
            </div>
          )}

          {/* Close button on image */}
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close product view"
              className="absolute top-3 right-3 rounded-full bg-popover/90 text-popover-foreground shadow-sm backdrop-blur-sm hover:bg-popover"
            >
              <X />
            </Button>
          </DialogClose>

          {/* badgeText pill */}
          {product.badgeText && (
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <Badge
                variant={badgePreset?.variant ?? "default"}
                className={`h-6 px-2.5 text-xs font-semibold shadow-sm ${
                  badgePreset?.className ?? ""
                }`}
              >
                {badgePreset?.emoji && (
                  <span aria-hidden="true">{badgePreset.emoji}</span>
                )}
                {product.badgeText}
              </Badge>
            </div>
          )}

          {/* Discount % pill */}
          {hasDiscount && (
            <Badge
              variant="destructive"
              className="absolute right-3 bottom-3 h-7 border-transparent bg-destructive px-2.5 text-xs font-bold text-primary-foreground shadow-sm"
            >
              <Flame className="size-3.5" aria-hidden="true" />
              {discountPercent}% OFF
            </Badge>
          )}
        </div>

        {/* Content */}
        <div className="space-y-4 p-5">
          {/* Category + tags */}
          <div className="flex flex-wrap items-center gap-2">
            {product.categoryName && (
              <Badge variant="outline" className="h-6 font-normal">
                <Tag
                  className="size-3 text-muted-foreground"
                  aria-hidden="true"
                />
                {product.categoryName}
              </Badge>
            )}
            {product.isTodaySpecial && (
              <Badge variant="secondary" className="h-6 font-normal">
                ✨ Today&apos;s Special
              </Badge>
            )}
            {product.isFeatured && (
              <Badge variant="secondary" className="h-6 font-normal">
                ⭐ Featured
              </Badge>
            )}
          </div>

          {/* Name + description */}
          <DialogHeader className="gap-1.5 text-left">
            <DialogTitle className="text-xl leading-snug font-semibold tracking-tight">
              {product.emoji && (
                <span className="mr-1.5" aria-hidden="true">
                  {product.emoji}
                </span>
              )}
              {product.name}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed">
              {product.description ||
                "Freshly prepared and made with care — a delicious choice for your next craving."}
            </DialogDescription>
          </DialogHeader>

          {/* Highlight text engagement card */}
          {product.highlightText && (
            <div className="rounded-xl border border-primary/20 bg-linear-to-r from-primary/15 via-primary/5 to-primary/15 px-4 py-3">
              <div className="flex items-start gap-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                    Why you&apos;ll love it
                  </p>
                  <p className="text-sm leading-snug font-medium text-foreground italic">
                    &ldquo;{product.highlightText}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Pricing + discount */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Price</p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-bold tracking-tight text-foreground">
                  {Number.isFinite(actualPrice)
                    ? actualPrice.toFixed(2)
                    : product.regularPrice}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-muted-foreground line-through">
                    {regular.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {hasDiscount ? (
              <Badge variant="default" className="h-6 px-2.5">
                Save {discountAmount.toFixed(2)} ({discountPercent}%)
              </Badge>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span
                  className={`size-2 rounded-full ${
                    product.isActive ? "bg-primary" : "bg-muted-foreground"
                  }`}
                  aria-hidden="true"
                />
                {product.isActive ? "Available now" : "Currently unavailable"}
              </span>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
