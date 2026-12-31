import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from '@/i18n/navigation'
import { ArrowRight } from "lucide-react";

import { formatPrice } from "@/lib/api";
import { fetchDealOfWeekProducts } from "@/lib/home-products";
import type { Product } from "@/types/api";
import DealCountdown from "./DealCountdown";
import RatingStars from "./RatingStars";
import WishlistButton from "./WishlistButton";
import { localize } from '@/lib/content'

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
  const rawPrice = defaultVariant?.price ?? minPrice;
  const price =
    defaultVariant?.effectivePrice ?? defaultVariant?.price ?? minPrice;
  const comparePrice =
    mrp != null && rawPrice != null && mrp > rawPrice ? mrp : rawPrice;
  const hasDiscount =
    comparePrice != null && price != null && comparePrice > price;
  const percent = hasDiscount
    ? Math.round(((comparePrice - price) / comparePrice) * 100)
    : null;
  const isRange = minPrice != null && maxPrice != null && minPrice !== maxPrice;
  const priceText = isRange
    ? `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`
    : price != null
      ? formatPrice(price)
      : "Price unavailable";

  return { comparePrice, price, percent, isRange, priceText };
};

const getProductImage = (product: Product) =>
  product.primaryImage ??
  product.images?.find((image) => image.isPrimary)?.url ??
  product.images?.[0]?.url ??
  null;

export default async function DealOfWeekSection() {
  const t = await getTranslations()
  const locale = await getLocale()
  const items = await fetchDealOfWeekProducts(3);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="rounded-2xl border-2 border-red-600 bg-[#fbfaf4] p-4 sm:p-6 lg:p-8">
        <h2 className="sr-only">{t('home.dealOfWeek')}</h2>

        <div className="mb-4 flex items-center gap-4">
          <span className="hidden h-px flex-1 bg-border sm:block" />
          <DealCountdown />
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
          <Link
            href="/weekly-discount"
            aria-label="Shop Deal Of The Week offers"
            className="group block overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Image
              src="/deal.jpeg"
              alt="Deal Of The Week — Up To 50% OFF on fresh picks, unbeatable prices, limited time only. Shop now."
              width={1344}
              height={756}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="hidden h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.015] md:block"
            />

            <div className="relative aspect-[16/10] w-full md:hidden">
              <Image
                src="/deal.jpeg"
                alt=""
                fill
                sizes="100vw"
                className="object-cover object-left transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-[#0f3a21]/45 to-[#0f3a21]/95" />
              <div className="absolute inset-y-0 right-0 flex w-[56%] flex-col items-end justify-center gap-1 pr-4 text-right">
                <span className="rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#1d3308]">
                  Deal Of The Week
                </span>
                <p className="mt-1 text-2xl font-extrabold leading-none text-white drop-shadow">
                  Up To <span className="text-amber-300">50%</span> OFF
                </p>
                <p className="text-[11px] leading-snug text-white/85">
                  Fresh picks, unbeatable prices
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#2f7d32] px-3 py-1.5 text-[11px] font-bold text-white shadow-md">
                  Shop Now
                  <ArrowRight className="size-3.5" />
                </span>
              </div>
            </div>
          </Link>

          <div className="flex flex-col gap-3 rounded-2xl bg-[#e3f4e8] p-3 sm:p-4">
            {items.map((product) => {
              const pricing = getProductPricing(product);
              const image = getProductImage(product);

              return (
                <article
                  key={product.id}
                  className="relative flex flex-1 gap-3 rounded-xl bg-white p-3 shadow-sm"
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
                          alt={localize(locale, product.name, product.nameBn)}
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
                        {localize(locale, product.category.name, product.category.nameBn)}
                      </p>

                      <div className="mt-1 flex flex-wrap items-baseline gap-1">
                        {!pricing.isRange &&
                        pricing.comparePrice != null &&
                        pricing.price != null &&
                        pricing.comparePrice > pricing.price ? (
                          <span className="text-[11px] text-muted-foreground line-through">
                            {formatPrice(pricing.comparePrice)}
                          </span>
                        ) : null}
                        <span className="text-sm font-bold text-foreground">
                          {pricing.priceText}
                        </span>
                        {pricing.percent ? (
                          <span className="rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            -{pricing.percent}%
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-foreground">
                        {localize(locale, product.name, product.nameBn)}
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
        </div>
      </div>
    </section>
  );
}
