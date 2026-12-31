import { ChevronRight, Star } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from '@/i18n/navigation'

import { Button } from "@/components/ui/button";
import { api, formatPrice, safeApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Paginated, Product } from "@/types/api";
import WishlistButton from "./WishlistButton";
import { localize } from '@/lib/content'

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

async function TrendingCard({ product }: { product: Product }) {
  const t = await getTranslations();
  const locale = await getLocale();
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
              alt={localize(locale, product.name, product.nameBn)}
              className="h-full w-full object-contain p-1 transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">
              {t('common.noImage')}
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <div className="flex flex-wrap items-center gap-1.5 pr-6">
            <p className="text-xs text-muted-foreground">
              {localize(locale, product.category.name, product.category.nameBn)}
            </p>
            <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700">
              {t('common.trending')}
            </span>
          </div>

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
                    : t('common.priceUnavailable')}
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
            {localize(locale, product.name, product.nameBn)}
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
              {reviewCount > 0 ? `(${rating.toFixed(2)})` : t('common.newLabel')}
            </span>
          </div>
        </div>
      </Link>

      <WishlistButton productId={product.id} />
    </article>
  );
}

export default async function ThirdSection() {
  const t = await getTranslations()
  const [trendingProducts, latestProducts] = await Promise.all([
    safeApi(() => api.get<Product[]>("/api/v1/product/trending?limit=8")),
    safeApi(() =>
      api.get<Paginated<Product>>("/api/v1/product?limit=8&sort=newest"),
    ),
  ]);

  const items =
    trendingProducts && trendingProducts.length > 0
      ? trendingProducts
      : (latestProducts?.items ?? []);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{t('home.trending')}</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
        <Button asChild variant="outline" size="sm">
          <Link href="/shop">
            {t('common.seeMore')}
            <ChevronRight className="size-4" />
          </Link>
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
        {t('home.trendingHint')}
      </p>

      <div className="my-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {items.map((product) => (
          <TrendingCard key={product.id} product={product} />
        ))}
      </div>

    </section>
  );
}
