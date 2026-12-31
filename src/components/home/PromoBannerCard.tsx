"use client";

import { Sparkles } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useEffect, useState } from "react";
import { useLocale } from "next-intl";

import { formatPrice } from "@/lib/api";
import { normalizeShopHref } from "@/lib/links";
import { localize } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { Banner } from "@/types/api";

interface PromoBannerCardProps {
  banner: Banner;
  lowestPrice: number | null;
  layout: "wide" | "compact";
}

const themeStyles: Record<
  string,
  {
    card: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    price: string;
    cta: string;
    image: string;
  }
> = {
  light: {
    card: "bg-[#eef1f5] text-foreground",
    eyebrow: "text-muted-foreground",
    title: "text-foreground",
    subtitle: "text-muted-foreground",
    price: "text-red-600",
    cta: "bg-white text-foreground shadow-sm group-hover:bg-primary group-hover:text-primary-foreground",
    image: "",
  },
  blue: {
    card: "bg-gradient-to-br from-blue-600 to-blue-800 text-white",
    eyebrow: "text-blue-100",
    title: "text-white",
    subtitle: "text-blue-100",
    price: "text-white",
    cta: "bg-white text-blue-700 shadow-sm group-hover:bg-blue-50",
    image: "border-2 border-white/30 shadow-lg",
  },
  pink: {
    card: "bg-gradient-to-br from-[#fff5f8] via-[#ffe4ec] to-[#ffd0e0] text-foreground",
    eyebrow: "text-rose-600",
    title: "text-foreground",
    subtitle: "text-rose-700",
    price: "text-rose-700",
    cta: "bg-white text-rose-700 shadow-sm group-hover:bg-rose-50",
    image: "shadow-md",
  },
  green: {
    card: "bg-gradient-to-br from-[#7da336] via-[#6b8e23] to-[#4c6717] text-white",
    eyebrow: "text-lime-100",
    title: "text-white",
    subtitle: "text-lime-100",
    price: "text-white",
    cta: "bg-white text-[#4c6717] shadow-md group-hover:bg-lime-50",
    image: "",
  },
  dark: {
    card: "bg-gradient-to-br from-neutral-800 to-neutral-950 text-white",
    eyebrow: "text-white/70",
    title: "text-white",
    subtitle: "text-white/80",
    price: "text-white",
    cta: "bg-white text-foreground shadow-sm group-hover:bg-white/90",
    image: "shadow-lg",
  },
};

const wideOverlayGradients: Record<string, string> = {
  light:
    "linear-gradient(to right, rgba(238,241,245,0.96) 0%, rgba(238,241,245,0.9) 34%, rgba(238,241,245,0.45) 52%, rgba(238,241,245,0) 70%)",
  blue: "linear-gradient(to right, rgba(29,78,216,0.96) 0%, rgba(29,78,216,0.9) 34%, rgba(29,78,216,0.4) 52%, rgba(29,78,216,0) 70%)",
  pink: "linear-gradient(to right, rgba(255,228,230,0.96) 0%, rgba(255,228,230,0.9) 34%, rgba(255,228,230,0.45) 52%, rgba(255,228,230,0) 70%)",
  dark: "linear-gradient(to right, rgba(23,23,23,0.96) 0%, rgba(23,23,23,0.9) 34%, rgba(23,23,23,0.4) 52%, rgba(23,23,23,0) 70%)",
};

export default function PromoBannerCard({
  banner,
  lowestPrice,
  layout,
}: PromoBannerCardProps) {
  const locale = useLocale();
  const styles = themeStyles[banner.theme] ?? themeStyles.light;
  const resolvedPrice =
    banner.price ?? (banner.priceLabel ? lowestPrice : null);
  const discountText = localize(locale, banner.discountText, banner.discountTextBn);
  const discountLines = discountText ? discountText.trim().split(/\s+/) : [];
  const isWide = layout === "wide";
  const galleryImages = isWide
    ? Array.from(
        new Set([banner.image, ...(banner.images ?? [])].filter(Boolean)),
      )
    : [banner.image];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const safeImageIndex =
    galleryImages.length > 0 ? activeImageIndex % galleryImages.length : 0;

  useEffect(() => {
    if (!isWide || galleryImages.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveImageIndex((current) => current + 1);
    }, 4000);

    return () => window.clearInterval(timer);
  }, [isWide, galleryImages.length]);

  if (!isWide && banner.theme === "green") {
    const badgeText = localize(locale, banner.badge, banner.badgeBn) || localize(locale, banner.description, banner.descriptionBn);
    const discountMatch = discountText
      ? discountText.trim().match(/^(up to)\s+(.+)$/i)
      : null;

    return (
      <Link
        href={normalizeShopHref(banner.href)}
        className="group relative flex min-h-52.5 flex-col overflow-hidden rounded-2xl bg-linear-to-br from-[#eefbe8] via-[#e3f6dc] to-[#d2f0c8] p-5 text-[#0d3b1e] transition-shadow hover:shadow-md"
      >
        {badgeText ? (
          <span className="relative z-10 inline-flex w-fit max-w-[88%] items-center gap-1.5 rounded-full bg-[#1f8a3b] py-1 pr-3 pl-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#0f5f28]">
              <Sparkles className="size-3" />
            </span>
            <span className="truncate">{badgeText}</span>
          </span>
        ) : null}

        <div className="relative z-10 mt-2.5 max-w-[62%]">
          <h2 className="text-2xl font-extrabold leading-tight text-[#0f4d23] sm:text-[26px]">
            {localize(locale, banner.title, banner.titleBn)}
          </h2>

          {banner.subtitle ? (
            <p className="mt-1 text-sm font-medium leading-snug text-[#173f25]">
              {localize(locale, banner.subtitle, banner.subtitleBn)}
            </p>
          ) : null}

          {resolvedPrice != null ? (
            <p className="mt-1.5 text-base font-bold text-[#0f4d23]">
              {banner.priceLabel ? `${banner.priceLabel} ` : ""}
              {formatPrice(resolvedPrice)}
            </p>
          ) : null}

          <span className="mt-3.5 inline-flex h-9 items-center gap-1.5 rounded-full text-[#0f4d23] px-4 text-xs font-semibold bg-white shadow-sm transition-colors">
            {localize(locale, banner.ctaLabel, banner.ctaLabelBn) || "Shop Now"}
          </span>
        </div>

        <div className="absolute inset-0 z-0 h-full w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={banner.image}
            alt={localize(locale, banner.title, banner.titleBn)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div
          className="absolute inset-0 z-1"
          style={{
            background:
              "linear-gradient(to right, rgba(238,251,232,0.98) 0%, rgba(238,251,232,0.94) 38%, rgba(227,246,220,0.62) 58%, rgba(210,240,200,0.22) 78%, rgba(210,240,200,0.05) 100%)",
          }}
        />

        {banner.discountText ? (
          <span className="absolute right-3 bottom-3 z-20 inline-flex max-w-[55%] -rotate-2 items-center justify-center rounded-lg bg-[#ffd21f] px-2.5 py-1.5 text-center text-[11px] font-black uppercase leading-tight text-[#1a2e05] shadow-md">
            {discountMatch ? (
              <span className="flex flex-col leading-tight">
                <span className="text-[9px] font-semibold normal-case">
                  {discountMatch[1]}
                </span>
                <span className="text-sm font-black">{discountMatch[2]}</span>
              </span>
            ) : (
              banner.discountText
            )}
          </span>
        ) : null}
      </Link>
    );
  }

  return (
    <Link
      href={banner.href}
      className={cn(
        "group relative overflow-hidden rounded-2xl transition-shadow hover:shadow-md",
        isWide
          ? "flex min-h-47.5 items-center p-5 sm:p-6"
          : "flex min-h-50 flex-col p-5",
        styles.card,
      )}
    >
      <div
        className={cn("relative z-10", isWide ? "max-w-[58%]" : "max-w-[64%]")}
      >
        {banner.description ? (
          <p
            className={cn(
              "text-[11px] font-medium uppercase tracking-wide sm:text-xs",
              styles.eyebrow,
            )}
          >
            {localize(locale, banner.description, banner.descriptionBn)}
          </p>
        ) : null}

        <h2
          className={cn(
            "mt-1 font-bold",
            isWide ? "text-xl sm:text-2xl" : "text-lg sm:text-xl",
            styles.title,
          )}
        >
          {localize(locale, banner.title, banner.titleBn)}
        </h2>

        {banner.subtitle ? (
          <p className={cn("mt-1 text-xs font-medium", styles.subtitle)}>
            {localize(locale, banner.subtitle, banner.subtitleBn)}
          </p>
        ) : null}

        {resolvedPrice != null ? (
          <p className={cn("mt-2 text-2xl font-bold", styles.price)}>
            {banner.priceLabel ? `${banner.priceLabel} ` : ""}
            {formatPrice(resolvedPrice)}
          </p>
        ) : null}

        <span
          className={cn(
            "mt-4 inline-flex items-center rounded-full font-medium transition-colors",
            isWide ? "h-9 px-4 text-sm" : "h-8 px-4 text-xs font-semibold",
            styles.cta,
          )}
        >
          {localize(locale, banner.ctaLabel, banner.ctaLabelBn) || "Shop Now"}
        </span>
      </div>

      {discountLines.length > 0 ? (
        <span
          className={cn(
            "absolute z-10 flex size-14 items-center justify-center rounded-full bg-red-600 p-1 text-center text-[11px] font-bold leading-tight text-white shadow-md",
            isWide ? "top-4 right-[46%]" : "top-7 left-[68%]",
          )}
        >
          <span className="flex flex-col items-center">
            {discountLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </span>
        </span>
      ) : null}

      <div
        className={cn(
          "absolute overflow-hidden",
          isWide
            ? "inset-0 h-full w-full"
            : banner.theme === "pink"
              ? "right-0 bottom-0 h-[66%] w-[80%]"
              : banner.theme === "green"
                ? "right-0 bottom-0 h-[62%] w-[54%]"
                : cn(
                    "right-2 bottom-2 h-[58%] w-[54%] rounded-xl",
                    styles.image,
                  ),
        )}
      >
        {isWide ? (
          galleryImages.map((image, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={`${image}-${index}`}
              src={image}
              alt={localize(locale, banner.title, banner.titleBn)}
              aria-hidden={index !== safeImageIndex}
              className={cn(
                "absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 group-hover:scale-105",
                index === safeImageIndex ? "opacity-100" : "opacity-0",
              )}
            />
          ))
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={banner.image}
            alt={localize(locale, banner.title, banner.titleBn)}
            className={cn(
              "h-full w-full transition-transform duration-300 group-hover:scale-105",
              banner.theme === "pink"
                ? "object-contain object-bottom-right mix-blend-multiply"
                : banner.theme === "green"
                  ? "object-contain object-bottom-right"
                  : "object-cover object-center",
            )}
          />
        )}
      </div>

      {isWide ? (
        <div
          className="absolute inset-0"
          style={{
            background:
              wideOverlayGradients[banner.theme] ?? wideOverlayGradients.light,
          }}
        />
      ) : null}
    </Link>
  );
}
