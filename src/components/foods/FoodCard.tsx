"use client";

import { Plus } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";

import RatingStars from "@/components/home/RatingStars";
import WishlistButton from "@/components/home/WishlistButton";
import { Button } from "@/components/ui/button";
import { ApiError, formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";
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

export default function FoodCard({ product }: { product: Product }) {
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
  const originalPrice =
    selectedVariant?.originalPrice ?? selectedVariant?.price ?? null;
  const mrp = selectedVariant?.mrp ?? null;
  const comparePrice =
    product.weeklyDiscount != null ? originalPrice : (mrp ?? originalPrice);
  const hasDiscount =
    comparePrice != null && price != null && comparePrice > price;
  const discountAmount = hasDiscount
    ? Math.round((comparePrice - price) * 100) / 100
    : 0;
  const unitLabel = selectedVariant?.label
    ? selectedVariant.label
    : selectedVariant?.unit
      ? unitLabels[selectedVariant.unit]
      : "";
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
    <article className="relative flex h-full w-full flex-col items-center rounded-xl border bg-card p-4 pt-6 text-center shadow-sm transition-shadow hover:shadow-md">
      <span className="absolute top-2.5 left-3 z-10 max-w-[55%] truncate text-xs text-muted-foreground">
        {localize(locale, product.category.name, product.category.nameBn)}
      </span>
      <WishlistButton productId={product.id} />

      {hasDiscount && discountAmount > 0 ? (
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
        <div className="relative h-36 w-full overflow-hidden">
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

          {product.weeklyDiscount ? (
            <span className="absolute bottom-0 left-0 rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
              {t('common.weeklyDiscount')}
            </span>
          ) : null}
        </div>

        <p className="mt-2 text-[11px] italic text-muted-foreground">
          {t('common.deliveryHours')}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground">
          {localize(locale, product.name, product.nameBn)}
        </h3>
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline justify-center gap-1">
        {hasDiscount && comparePrice != null ? (
          <span className="text-xs text-muted-foreground line-through">
            {formatPrice(comparePrice)}
          </span>
        ) : null}
        <span className="text-base font-bold text-red-600">
          {price != null ? formatPrice(price) : "Price unavailable"}
        </span>
        {unitLabel ? (
          <span className="text-[11px] text-muted-foreground">
            {t('common.perUnit', { unit: unitLabel })}
          </span>
        ) : null}
      </div>

      <div className="mt-1.5">
        <RatingStars
          rating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>

      <div className="mt-auto w-full pt-3">
        {variants.length > 1 ? (
          <select
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            aria-label={`Choose variant for ${localize(locale, product.name, product.nameBn)}`}
            className="mx-auto mb-2 flex h-8 w-full max-w-[150px] rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.stock <= 0}
              >
                {variant.label ?? unitLabels[variant.unit] ?? variant.unit}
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
