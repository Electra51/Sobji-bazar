import Image from "next/image";
import Link from "next/link";

import { api, formatPrice, safeApi } from "@/lib/api";
import type { Paginated, Product } from "@/types/api";
import DealCountdown from "./DealCountdown";
import RatingStars from "./RatingStars";
import WishlistButton from "./WishlistButton";

const getActiveVariants = (product: Product) =>
  product.variants.filter((variant) => variant.isActive);

const getProductPricing = (product: Product) => {
  const variants = getActiveVariants(product);
  const prices = variants.map((variant) => variant.price);
  const minPrice =
    product.minPrice ?? (prices.length ? Math.min(...prices) : null);
  const maxPrice =
    product.maxPrice ?? (prices.length ? Math.max(...prices) : null);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const mrp = defaultVariant?.mrp ?? null;
  const price =
    defaultVariant?.effectivePrice ?? defaultVariant?.price ?? minPrice;
  const hasDiscount = mrp != null && price != null && mrp > price;
  const percent =
    hasDiscount && mrp != null && price != null
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;
  const isRange = minPrice != null && maxPrice != null && minPrice !== maxPrice;
  const priceText = isRange
    ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`
    : price != null
      ? formatPrice(price)
      : "Price unavailable";

  return { mrp, price, percent, isRange, priceText };
};

const getProductImage = (product: Product) =>
  product.primaryImage ??
  product.images?.find((image) => image.isPrimary)?.url ??
  product.images?.[0]?.url ??
  null;

const productHasDiscount = (product: Product) =>
  getActiveVariants(product).some(
    (variant) => variant.mrp != null && variant.mrp > variant.price,
  );

export default async function DealOfWeekSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>("/api/v1/product?limit=12&sort=newest"),
  );

  const allItems = products?.items ?? [];

  if (allItems.length === 0) {
    return null;
  }

  // Show discounted products first so the "deal" section features real offers.
  const items = [...allItems].sort(
    (first, second) =>
      Number(productHasDiscount(second)) - Number(productHasDiscount(first)),
  );

  const featured = items[0];
  const smallProducts = items.slice(1, 7);
  const featuredPricing = getProductPricing(featured);
  const featuredImage = getProductImage(featured);

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border-2 border-red-600 bg-[#fbfaf4] p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
            Deal Of The Week
          </h2>
          <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
          <span className="hidden h-px flex-1 bg-border sm:block" />
          <DealCountdown />
        </div>

        <div className="mt-5 rounded-2xl bg-[#e3f4e8] p-4 sm:p-5 lg:p-6">
          <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr_1.5fr]">
            {/* Promo image */}
            <div className="relative hidden min-h-105 overflow-hidden rounded-xl lg:block">
              <Image
                src="/images/shop.jpg"
                alt="Fresh groceries deal"
                fill
                sizes="(min-width: 1024px) 25vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-green-950/35 via-transparent to-transparent" />
            </div>

            {/* Featured product */}
            <article className="relative flex h-full flex-col rounded-xl bg-white p-5 shadow-sm">
              <WishlistButton productId={featured.id} />

              <Link
                href={`/product/${featured.slug}`}
                className="flex h-full flex-col"
              >
                <p className="pr-8 text-xs text-muted-foreground">
                  {featured.category.name}
                </p>

                <div className="flex flex-1 items-center justify-center py-4">
                  {featuredImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={featuredImage}
                      alt={featured.name}
                      className="max-h-48 w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-48 w-full items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
                      No image
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg font-bold text-foreground">
                    {featuredPricing.priceText}
                  </span>
                  {featuredPricing.percent ? (
                    <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      -{featuredPricing.percent}%
                    </span>
                  ) : null}
                </div>

                <div className="mt-1">
                  <RatingStars
                    rating={featured.averageRating}
                    reviewCount={featured.reviewCount}
                  />
                </div>

                <h3 className="mt-2 line-clamp-2 text-sm font-medium leading-snug text-foreground">
                  {featured.name}
                </h3>
              </Link>
            </article>

            {/* Small deal cards */}
            {smallProducts.length > 0 ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {smallProducts.map((product) => {
                  const pricing = getProductPricing(product);
                  const image = getProductImage(product);

                  return (
                    <article
                      key={product.id}
                      className="relative flex gap-3 rounded-xl bg-white p-3 shadow-sm"
                    >
                      <WishlistButton productId={product.id} />

                      <Link
                        href={`/product/${product.slug}`}
                        className="flex min-w-0 flex-1 gap-3"
                      >
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-muted/40">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={image}
                              alt={product.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
                              No image
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 pr-6">
                          <p className="text-[11px] text-muted-foreground">
                            {product.category.name}
                          </p>

                          <div className="mt-1 flex flex-wrap items-baseline gap-1">
                            {!pricing.isRange &&
                            pricing.mrp != null &&
                            pricing.price != null &&
                            pricing.mrp > pricing.price ? (
                              <span className="text-[11px] text-muted-foreground line-through">
                                {formatPrice(pricing.mrp)}
                              </span>
                            ) : null}
                            <span className="text-sm font-bold text-foreground">
                              {pricing.priceText}
                            </span>
                          </div>

                          <h3 className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-foreground">
                            {product.name}
                          </h3>

                          <div className="mt-1.5">
                            <RatingStars
                              rating={product.averageRating}
                              reviewCount={product.reviewCount}
                            />
                          </div>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
