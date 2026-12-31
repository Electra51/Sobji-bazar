"use client";

import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { ApiError, formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/api";
import { localize } from '@/lib/content'

const unitLabels: Record<string, string> = {
  KG: "Kg",
  GRAM: "Gram",
  PIECE: "Piece",
  PACK: "Pack",
  LITRE: "Litre",
  ML: "ml",
};

const formatDiscount = (amount: number) =>
  Number.isInteger(amount)
    ? `৳${amount}`
    : `৳${amount.toFixed(2).replace(/\.?0+$/, "")}`;

function getBadge(
  product: Product,
  isTopSeller: boolean,
  isMostPicked: boolean,
  labels: { buySave: string; b2g1: string; topSeller: string; mostPicked: string },
): { label: string; className: string } | null {
  const name = product.name.toLowerCase();

  if (/buy\s*1\s*get\s*1/.test(name)) {
    return { label: labels.buySave, className: "bg-purple-600" };
  }

  if (/buy\s*2\s*get\s*1|\bb2g1\b/.test(name)) {
    return { label: labels.b2g1, className: "bg-purple-600" };
  }

  if (isTopSeller) {
    return { label: labels.topSeller, className: "bg-teal-600" };
  }

  if (isMostPicked) {
    return { label: labels.mostPicked, className: "bg-orange-500" };
  }

  return null;
}

function ProductCard({
  product,
  isTopSeller,
  isMostPicked,
}: {
  product: Product;
  isTopSeller: boolean;
  isMostPicked: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { addItem } = useCart();

  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];

  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (
      variantId &&
      product.variants.some(
        (variant) => variant.isActive && variant.id === variantId,
      )
    ) {
      return;
    }

    setVariantId(defaultVariant?.id ?? "");
  }, [defaultVariant?.id, product.variants, variantId]);

  const selectedVariant =
    variants.find((variant) => variant.id === variantId) ?? defaultVariant;
  const image =
    product.primaryImage ??
    product.images?.find((item) => item.isPrimary)?.url ??
    product.images?.[0]?.url ??
    null;
  const price =
    selectedVariant?.effectivePrice ??
    selectedVariant?.price ??
    product.minPrice;
  const mrp = selectedVariant?.mrp ?? null;
  const hasDiscount = mrp != null && price != null && mrp > price;
  const discountAmount =
    hasDiscount && mrp != null && price != null ? mrp - price : null;
  const badge = getBadge(product, isTopSeller, isMostPicked, {
    buySave: t('common.buySave'),
    b2g1: t('common.b2g1'),
    topSeller: t('common.topSeller'),
    mostPicked: t('common.mostPicked'),
  });
  const unitLabel =
    selectedVariant?.label ??
    (selectedVariant?.unit ? unitLabels[selectedVariant.unit] : "") ??
    "";
  const outOfStock = !selectedVariant || selectedVariant.stock <= 0;

  const addToBag = async () => {
    if (!selectedVariant || outOfStock) return;

    setAdding(true);

    try {
      await addItem(selectedVariant.id, 1);
      toast.success(t('common.addedToBag'));
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('common.couldNotAdd'),
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="relative flex w-50 shrink-0 snap-start flex-col items-center rounded-lg border bg-white p-4 pt-6 text-center shadow-sm transition-shadow hover:shadow-md sm:w-55">
      {badge ? (
        <span
          className={cn(
            "absolute top-2 right-2 z-10 rounded-sm px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm",
            badge.className,
          )}
        >
          {badge.label}
        </span>
      ) : null}

      {discountAmount != null ? (
        <span
          className="absolute top-0 left-2 z-10 flex w-14 flex-col items-center bg-red-600 px-1 pt-1 pb-2 text-[10px] font-bold leading-tight text-white"
          style={{
            clipPath: "polygon(0 0, 100% 0, 100% 88%, 50% 100%, 0 88%)",
          }}
        >
          <span>{formatDiscount(discountAmount)}</span>
          <span className="text-[9px]">OFF</span>
        </span>
      ) : null}

      <Link
        href={`/product/${product.slug}`}
        className="flex w-full flex-col items-center"
      >
        <div className="relative h-32 w-full overflow-hidden">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={localize(locale, product.name, product.nameBn)}
              className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
              {t('common.noImage')}
            </div>
          )}
        </div>

        <p className="mt-2 text-[11px] italic text-muted-foreground">
          {t('common.deliveryHours')}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-bold leading-snug text-foreground">
          {localize(locale, product.name, product.nameBn)}
        </h3>
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline justify-center gap-1">
        {hasDiscount && mrp != null ? (
          <span className="text-xs text-muted-foreground line-through">
            {formatPrice(mrp)}
          </span>
        ) : null}
        <span className="text-base font-bold text-red-600">
          {price != null ? formatPrice(price) : "—"}
        </span>
        {unitLabel ? (
          <span className="text-[11px] text-muted-foreground">
            {t('common.perUnit', { unit: unitLabel })}
          </span>
        ) : null}
      </div>

      <div className="mt-auto w-full pt-4">
        {variants.length > 1 ? (
          <select
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            aria-label={`Choose variant for ${localize(locale, product.name, product.nameBn)}`}
            className="mx-auto mb-2 flex h-8 w-full max-w-32.5 rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.stock <= 0}
              >
                {variant.label ?? variant.unit}
                {variant.stock <= 0 ? ` ${t('common.outOfStockOption')}` : ""}
              </option>
            ))}
          </select>
        ) : null}

        <Button
          type="button"
          className="h-9 w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          disabled={outOfStock || adding}
          onClick={() => void addToBag()}
        >
          <Plus className="size-4" />
          {adding ? t('common.adding') : outOfStock ? t('common.outOfStock') : t('common.addToCart')}
        </Button>
      </div>
    </article>
  );
}

export default function FeaturedCategoryRail({
  products,
  label,
}: {
  products: Product[];
  label: string;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateArrows = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;

    setCanScrollLeft(rail.scrollLeft > 4);
    setCanScrollRight(
      rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4,
    );
  }, []);

  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [updateArrows, products]);

  const scroll = (direction: number) => {
    const rail = railRef.current;
    if (!rail) return;

    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.8, 320),
      behavior: "smooth",
    });
  };

  // Real sales from the last 30 days (top 2 by sold quantity).
  const topSellerIds = new Set(
    [...products]
      .filter((product) => (product.soldCount ?? 0) > 0)
      .sort(
        (first, second) =>
          (second.soldCount ?? 0) - (first.soldCount ?? 0) ||
          (second.averageRating ?? 0) - (first.averageRating ?? 0),
      )
      .slice(0, 2)
      .map((product) => product.id),
  );

  // Real interest from the last 7 days (views, wishlist adds, cart adds).
  const remaining = products.filter(
    (product) => !topSellerIds.has(product.id),
  );
  const hasInterestData = remaining.some(
    (product) => (product.interestCount ?? 0) > 0,
  );
  const pickedIds = new Set(
    hasInterestData
      ? [...remaining]
          .filter((product) => (product.interestCount ?? 0) > 0)
          .sort(
            (first, second) =>
              (second.interestCount ?? 0) - (first.interestCount ?? 0),
          )
          .slice(0, 2)
          .map((product) => product.id)
      : remaining.map((product) => product.id),
  );

  return (
    <div className="relative mt-6">
      <div
        ref={railRef}
        onScroll={updateArrows}
        className="flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-label={label}
      >
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isTopSeller={topSellerIds.has(product.id)}
            isMostPicked={pickedIds.has(product.id)}
          />
        ))}
      </div>

      {canScrollLeft ? (
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="absolute top-1/2 left-1 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-md bg-yellow-400 text-foreground shadow-md transition-colors hover:bg-yellow-300"
        >
          <ChevronLeft className="size-5" />
        </button>
      ) : null}

      {canScrollRight ? (
        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label="Scroll right"
          className="absolute top-1/2 right-1 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-yellow-400 text-foreground shadow-md transition-colors hover:bg-yellow-300"
        >
          <ChevronRight className="size-5" />
        </button>
      ) : null}
    </div>
  );
}
