"use client";

import { Button } from "@/components/ui/button";
import { ApiError, formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";
import type { Product } from "@/types/api";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { localize } from '@/lib/content'

function ProductCard({ product }: { product: Product }) {
  const t = useTranslations()
  const locale = useLocale()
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
  const unitLabel = selectedVariant?.label ?? selectedVariant?.unit ?? "";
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
    <article className="flex w-47.5 shrink-0 snap-start flex-col items-center rounded-xl border bg-card p-4 text-center shadow-sm transition-shadow hover:shadow-md sm:w-52.5">
      <Link
        href={`/product/${product.slug}`}
        className="flex w-full flex-col items-center"
      >
        <div className="relative h-28 w-full overflow-hidden">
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
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground">
          {localize(locale, product.name, product.nameBn)}
        </h3>
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline justify-center gap-1">
        <span className="text-base font-bold text-red-600">
          {price != null ? formatPrice(price) : "—"}
        </span>
        {unitLabel ? (
          <span className="text-[11px] text-muted-foreground">
            {t('common.perUnit', { unit: unitLabel })}
          </span>
        ) : null}
      </div>

      <div className="mt-auto w-full pt-3">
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

export default function VegetableRail({ products }: { products: Product[] }) {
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

  return (
    <div className="relative mt-6">
      <div
        ref={railRef}
        onScroll={updateArrows}
        className="flex snap-x gap-4 overflow-x-auto pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-label="Fresh vegetables products"
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {canScrollLeft ? (
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label="Scroll left"
          className="absolute top-1/2 left-1 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-yellow-400 text-foreground shadow-md transition-colors hover:bg-yellow-300"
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
