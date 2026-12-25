import { ChevronRight, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { api, formatPrice, safeApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Paginated, Product } from "@/types/api";
import WishlistButton from "./WishlistButton";

const getPricing = (product: Product) => {
  const variants = product.variants.filter((variant) => variant.isActive);
  const prices = variants.map((variant) => variant.price);
  const minPrice =
    product.minPrice ?? (prices.length ? Math.min(...prices) : null);
  const maxPrice =
    product.maxPrice ?? (prices.length ? Math.max(...prices) : null);
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0];
  const mrp = defaultVariant?.mrp ?? null;
  const discount =
    mrp && defaultVariant && mrp > defaultVariant.price
      ? Math.round(((mrp - defaultVariant.price) / mrp) * 100)
      : null;

  return { minPrice, maxPrice, defaultVariant, mrp, discount };
};

function TrendingCard({ product }: { product: Product }) {
  const { minPrice, maxPrice, defaultVariant, mrp, discount } =
    getPricing(product);
  const image =
    product.primaryImage ??
    product.images?.find((item) => item.isPrimary)?.url ??
    product.images?.[0]?.url ??
    null;
  const rating = product.averageRating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const filledStars = Math.round(rating);
  const isRange = minPrice != null && maxPrice != null && minPrice !== maxPrice;

  return (
    <article className="group relative flex gap-4 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md">
      <Link
        href={`/product/${product.slug}`}
        className="flex min-w-0 flex-1 gap-4"
      >
        <div className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <p className="text-xs text-muted-foreground">
            {product.category.name}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {isRange ? (
              <span className="text-sm font-bold text-foreground">
                {formatPrice(minPrice)} – {formatPrice(maxPrice)}
              </span>
            ) : (
              <>
                <span className="text-sm font-bold text-foreground">
                  {minPrice != null
                    ? formatPrice(minPrice)
                    : "Price unavailable"}
                </span>
                {mrp && defaultVariant && mrp > defaultVariant.price ? (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatPrice(mrp)}
                  </span>
                ) : null}
              </>
            )}

            {discount ? (
              <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                -{discount}%
              </span>
            ) : null}
          </div>

          <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {product.name}
          </h3>

          <div className="mt-2 flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                className={cn(
                  "size-3.5",
                  index < filledStars
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-muted text-muted-foreground/30",
                )}
              />
            ))}
            <span className="ml-1 text-xs text-muted-foreground">
              {reviewCount > 0 ? `(${rating.toFixed(2)})` : "(New)"}
            </span>
          </div>
        </div>
      </Link>

      <WishlistButton productId={product.id} />
    </article>
  );
}

export default async function ThirdSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>("/api/v1/product?limit=8&sort=newest"),
  );

  const items = products?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Trending Products</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
        <Button asChild variant="outline" size="sm">
          <Link href="/shop">
            See More
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      </div>

      <div className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((product) => (
          <TrendingCard key={product.id} product={product} />
        ))}
      </div>

      {/* Deal banner */}
      <div className="relative overflow-hidden rounded-2xl border bg-linear-to-r from-[#f4f5f7] via-white to-[#efeee8]">
        <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_auto_1fr] lg:p-10">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Daily Grocery
            </p>
            <h3 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">
              Tuesday Night <span className="text-primary">Weekend Deal!</span>
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Fresh groceries at up to 15% off — limited time only.
            </p>
            <Button asChild className="mt-4 rounded-full">
              <Link href="/shop">Shop Now</Link>
            </Button>
          </div>

          <div className="flex justify-center">
            <div className="flex size-28 flex-col items-center justify-center rounded-2xl bg-red-600 text-center text-white shadow-lg">
              <span className="text-2xl font-bold leading-none">15%</span>
              <span className="mt-1 text-xs font-semibold uppercase">
                Discount
              </span>
              <span className="mt-1 text-[10px] text-white/80">
                Limited Time Only
              </span>
            </div>
          </div>

          <div className="relative h-40 overflow-hidden rounded-xl lg:h-44">
            <Image
              src="/images/shop.jpg"
              alt="Fresh grocery deal"
              fill
              sizes="(min-width: 1024px) 30vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
