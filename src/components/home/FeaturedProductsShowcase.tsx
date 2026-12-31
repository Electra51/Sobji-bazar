"use client";

import { ChevronRight } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types/api";
import RatingStars from "./RatingStars";
import WishlistButton from "./WishlistButton";

const unitLabels: Record<string, string> = {
  KG: "Kg",
  GRAM: "Gram",
  PIECE: "Piece",
  PACK: "Pack",
  LITRE: "Litre",
  ML: "ml",
};

const getImage = (product: Product) =>
  product.primaryImage ??
  product.images?.find((item) => item.isPrimary)?.url ??
  product.images?.[0]?.url ??
  null;

const getVariantLabel = (variant: ProductVariant) =>
  variant.label ?? unitLabels[variant.unit] ?? variant.unit;

const getPriceRange = (product: Product) => {
  const variants = product.variants.filter((variant) => variant.isActive);
  const prices = variants.map((variant) => variant.price);
  const minPrice =
    product.minPrice ?? (prices.length ? Math.min(...prices) : null);
  const maxPrice =
    product.maxPrice ?? (prices.length ? Math.max(...prices) : null);

  return { minPrice, maxPrice };
};

const formatRange = (minPrice: number | null, maxPrice: number | null) => {
  if (minPrice == null) return "Price unavailable";
  if (maxPrice == null || minPrice === maxPrice) return formatPrice(minPrice);
  return `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;
};

function BestSellingShowcase({ products }: { products: Product[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const product = products[activeIndex] ?? products[0];

  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");

  useEffect(() => {
    setVariantId(defaultVariant?.id ?? "");
  }, [product.id, defaultVariant?.id]);

  const selectedVariant =
    variants.find((variant) => variant.id === variantId) ?? defaultVariant;
  const image = getImage(product);
  const price =
    selectedVariant?.effectivePrice ??
    selectedVariant?.price ??
    product.minPrice;
  const mrp = selectedVariant?.mrp ?? null;
  const discount =
    mrp != null && price != null && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;

  return (
    <aside className="flex h-full flex-col rounded-xl border bg-card p-5">
      <h3 className="text-lg font-bold text-foreground">Best Selling</h3>
      <div className="mt-2 flex items-center gap-2">
        <span className="h-0.5 w-10 rounded-full bg-primary" />
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="relative mt-4 flex-1">
        <span className="text-xs text-muted-foreground">
          {product.category.name}
        </span>
        <WishlistButton productId={product.id} />

        <Link
          href={`/product/${product.slug}`}
          className="mt-2 flex items-center justify-center"
        >
          <div className="relative h-52 w-full sm:h-56">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                No image
              </div>
            )}
          </div>
        </Link>

        {products.length > 1 ? (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {products.map((item, index) => {
              const active = index === activeIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show ${item.name}`}
                  aria-current={active}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    active
                      ? "w-5 bg-primary"
                      : "w-3 bg-muted-foreground/30 hover:bg-muted-foreground/50",
                  )}
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {variants.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = variant.id === selectedVariant?.id;

            return (
              <button
                key={variant.id}
                type="button"
                disabled={variant.stock <= 0}
                onClick={() => setVariantId(variant.id)}
                aria-pressed={active}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-primary bg-emerald-50 text-emerald-700"
                    : "bg-white text-foreground hover:border-foreground/40",
                )}
              >
                {getVariantLabel(variant)}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-base font-bold text-foreground">
          {price != null ? formatPrice(price) : "Price unavailable"}
        </span>
        {mrp != null && price != null && mrp > price ? (
          <span className="text-sm text-muted-foreground line-through">
            {formatPrice(mrp)}
          </span>
        ) : null}
        {discount ? (
          <span className="rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
            -{discount}%
          </span>
        ) : null}
      </div>

      <div className="mt-2">
        <RatingStars
          rating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-primary"
      >
        {product.name}
      </Link>
    </aside>
  );
}

function HorizontalCard({ product }: { product: Product }) {
  const { minPrice, maxPrice } = getPriceRange(product);
  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const price =
    defaultVariant?.effectivePrice ?? defaultVariant?.price ?? minPrice;
  const mrp = defaultVariant?.mrp ?? null;
  const isRange = minPrice != null && maxPrice != null && minPrice !== maxPrice;
  const discount =
    !isRange && mrp != null && price != null && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;
  const image = getImage(product);

  return (
    <article className="relative flex gap-3 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md">
      <Link
        href={`/product/${product.slug}`}
        className="size-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-28"
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-contain p-1 transition-transform duration-300 hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
            No image
          </div>
        )}
      </Link>

      <div className="min-w-0 flex-1 pr-6">
        <p className="text-xs text-muted-foreground">{product.category.name}</p>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {isRange ? (
            <span className="text-sm font-bold text-foreground">
              {formatRange(minPrice, maxPrice)}
            </span>
          ) : (
            <>
              <span className="text-sm font-bold text-foreground">
                {price != null ? formatPrice(price) : "Price unavailable"}
              </span>
              {mrp != null && price != null && mrp > price ? (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(mrp)}
                </span>
              ) : null}
              {discount ? (
                <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  -{discount}%
                </span>
              ) : null}
            </>
          )}
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug text-foreground hover:text-primary"
        >
          {product.name}
        </Link>

        <div className="mt-2">
          <RatingStars
            rating={product.averageRating}
            reviewCount={product.reviewCount}
          />
        </div>
      </div>

      <WishlistButton productId={product.id} />
    </article>
  );
}

function VerticalFeaturedCard({ product }: { product: Product }) {
  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");

  useEffect(() => {
    setVariantId(defaultVariant?.id ?? "");
  }, [product.id, defaultVariant?.id]);

  const selectedVariant =
    variants.find((variant) => variant.id === variantId) ?? defaultVariant;
  const image = getImage(product);
  const price =
    selectedVariant?.effectivePrice ??
    selectedVariant?.price ??
    product.minPrice;
  const mrp = selectedVariant?.mrp ?? null;
  const discount =
    mrp != null && price != null && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;

  return (
    <article className="relative flex h-full flex-col rounded-xl border bg-card p-5">
      <span className="text-xs text-muted-foreground">
        {product.category.name}
      </span>
      <WishlistButton productId={product.id} />

      <Link
        href={`/product/${product.slug}`}
        className="mt-3 flex flex-1 items-center justify-center"
      >
        <div className="relative h-60 w-full sm:h-72">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>

      {variants.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {variants.map((variant) => {
            const active = variant.id === selectedVariant?.id;

            return (
              <button
                key={variant.id}
                type="button"
                disabled={variant.stock <= 0}
                onClick={() => setVariantId(variant.id)}
                aria-pressed={active}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "border-primary bg-emerald-50 text-emerald-700"
                    : "bg-white text-foreground hover:border-foreground/40",
                )}
              >
                {getVariantLabel(variant)}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-base font-bold text-foreground">
          {price != null ? formatPrice(price) : "Price unavailable"}
        </span>
        {mrp != null && price != null && mrp > price ? (
          <span className="text-sm text-muted-foreground line-through">
            {formatPrice(mrp)}
          </span>
        ) : null}
        {discount ? (
          <span className="rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
            -{discount}%
          </span>
        ) : null}
      </div>

      <div className="mt-2">
        <RatingStars
          rating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-foreground hover:text-primary"
      >
        {product.name}
      </Link>
    </article>
  );
}

export default function FeaturedProductsShowcase({
  bestSelling,
  featured,
  grid,
}: {
  bestSelling: Product[];
  featured: Product;
  grid: Product[];
}) {
  const leftColumn = grid.filter((_, index) => index % 2 === 0);
  const rightColumn = grid.filter((_, index) => index % 2 === 1);

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[330px_minmax(0,1fr)]">
      <BestSellingShowcase products={bestSelling} />

      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-4">
          <h2 className="shrink-0 text-xl font-bold text-foreground sm:text-2xl">
            Featured Products
          </h2>
          <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
          <span className="hidden h-px flex-1 bg-border sm:block" />
          <Button
            asChild
            variant="outline"
            size="sm"
            className="ml-auto shrink-0 sm:ml-0"
          >
            <Link href="/shop">
              See More
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="flex flex-col gap-4">
            {leftColumn.map((product) => (
              <HorizontalCard key={product.id} product={product} />
            ))}
          </div>

          <VerticalFeaturedCard product={featured} />

          <div className="flex flex-col gap-4">
            {rightColumn.map((product) => (
              <HorizontalCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
