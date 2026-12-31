"use client";

import { ChevronRight, Plus, RefreshCw } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { ApiError, formatPrice } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import type { Product, ProductVariant } from "@/types/api";
import RatingStars from "./RatingStars";
import WishlistButton from "./WishlistButton";
import { localize } from '@/lib/content'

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

function useAddToBag(product: Product) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();
  const { addItem } = useCart();

  const variants = product.variants.filter((variant) => variant.isActive);
  const variant =
    variants.find((item) => item.isDefault) ?? variants[0] ?? null;
  const [adding, setAdding] = useState(false);
  const outOfStock = !variant || variant.stock <= 0;

  const addToBag = async () => {
    if (!variant || outOfStock) return;

    if (!user) {
      toast(t('common.signInToAdd'));
      router.push(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    setAdding(true);

    try {
      await addItem(variant.id, 1);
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

  return { adding, outOfStock, addToBag };
}

function FeaturedCard({ product }: { product: Product }) {
  const t = useTranslations();
  const locale = useLocale();
  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? "");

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
        {localize(locale, product.category.name, product.category.nameBn)}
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
              alt={localize(locale, product.name, product.nameBn)}
              className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
              {t('common.noImage')}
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
        <span className="text-lg font-bold text-foreground">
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
        {localize(locale, product.name, product.nameBn)}
      </Link>
    </article>
  );
}

function SmallCard({ product }: { product: Product }) {
  const t = useTranslations();
  const locale = useLocale();
  const { minPrice, maxPrice } = getPriceRange(product);
  const variants = product.variants.filter((variant) => variant.isActive);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const mrp = defaultVariant?.mrp ?? null;
  const price =
    defaultVariant?.effectivePrice ?? defaultVariant?.price ?? minPrice;
  const isRange = minPrice != null && maxPrice != null && minPrice !== maxPrice;
  const image = getImage(product);
  const { adding, outOfStock, addToBag } = useAddToBag(product);

  return (
    <article className="group relative flex flex-col rounded-xl border bg-card p-4">
      <span className="pr-8 text-xs text-muted-foreground">
        {localize(locale, product.category.name, product.category.nameBn)}
      </span>
      <WishlistButton productId={product.id} />

      <Link href={`/product/${product.slug}`} className="mt-2 block">
        <div className="relative h-28 w-full">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={localize(locale, product.name, product.nameBn)}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
              {t('common.noImage')}
            </div>
          )}
        </div>
      </Link>

      <div className="absolute top-14 right-2 z-10 flex flex-col gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={() => void addToBag()}
          disabled={adding || outOfStock}
          aria-label={`Add ${localize(locale, product.name, product.nameBn)} to bag`}
          className="flex size-8 items-center justify-center rounded-full border bg-white text-muted-foreground shadow-sm transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="size-4" />
        </button>
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${localize(locale, product.name, product.nameBn)}`}
          className="flex size-8 items-center justify-center rounded-full border bg-white text-muted-foreground shadow-sm transition-colors hover:border-primary hover:text-primary"
        >
          <RefreshCw className="size-3.5" />
        </Link>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {isRange ? (
          <span className="text-sm font-bold text-foreground">
            {formatRange(minPrice, maxPrice)}
          </span>
        ) : (
          <>
            <span className="text-sm font-bold text-foreground">
              {price != null ? formatPrice(price) : t('common.priceUnavailable')}
            </span>
            {mrp != null && price != null && mrp > price ? (
              <span className="text-xs text-muted-foreground line-through">
                {formatPrice(mrp)}
              </span>
            ) : null}
          </>
        )}
      </div>

      <div className="mt-1.5">
        <RatingStars
          rating={product.averageRating}
          reviewCount={product.reviewCount}
        />
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="mt-1.5 line-clamp-2 text-sm font-medium leading-snug text-foreground hover:text-primary"
      >
        {localize(locale, product.name, product.nameBn)}
      </Link>
    </article>
  );
}

function BestSellingCard({ products }: { products: Product[] }) {
  const t = useTranslations();
  const locale = useLocale();
  return (
    <aside className="h-fit rounded-xl border bg-card p-5">
      <h3 className="text-xl font-semibold">{t('home.bestSelling')}</h3>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        {t('home.bestSellingHint')}
      </p>
      <div className="mt-2 flex items-center gap-2">
        <span className="h-0.5 w-10 rounded-full bg-primary" />
        <span className="h-px flex-1 bg-border" />
      </div>

      <ul className="mt-4 space-y-4">
        {products.map((product) => {
          const { minPrice, maxPrice } = getPriceRange(product);
          const image = getImage(product);

          return (
            <li key={product.id}>
              <Link
                href={`/product/${product.slug}`}
                className="group flex items-center gap-3"
              >
                <div className="size-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={localize(locale, product.name, product.nameBn)}
                      className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                      {t('common.noImage')}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="mt-1 line-clamp-1 text-sm text-muted-foreground group-hover:text-foreground">
                    {localize(locale, product.name, product.nameBn)}
                  </p>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-foreground">
                      {formatRange(minPrice, maxPrice)}
                    </p>
                    {product.soldCount && product.soldCount > 0 ? (
                      <p className="mt-1 inline-flex w-fit rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                        {t('home.soldCount', { count: product.soldCount })}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-1">
                    <RatingStars
                      rating={product.averageRating}
                      reviewCount={product.reviewCount}
                    />
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default function TopRatedProducts({
  featured,
  grid,
  bestSelling,
}: {
  featured: Product;
  grid: Product[];
  bestSelling: Product[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="min-w-0">
        <div className="flex items-center gap-3 sm:gap-4">
          <h2 className="shrink-0 text-xl font-semibold">{t('home.featuredProducts')}</h2>
          <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
          <span className="hidden h-px flex-1 bg-border sm:block" />
          <Button
            asChild
            variant="outline"
            size="sm"
            className="ml-auto shrink-0 sm:ml-0"
          >
            <Link href="/shop">
              {t('common.seeMore')}
              <ChevronRight className="size-4" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div
            className={cn(
              grid.length === 0 ? "md:col-span-3" : "md:row-span-2",
            )}
          >
            <FeaturedCard product={featured} />
          </div>

          {grid.map((product) => (
            <SmallCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      <BestSellingCard products={bestSelling} />
    </div>
  );
}
