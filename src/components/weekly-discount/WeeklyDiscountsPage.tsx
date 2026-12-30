"use client";

import { BadgePercent, Clock, Plus, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError, formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import type {
  Product,
  WeeklyDiscountCurrent,
  WeeklyDiscountOffer,
} from "@/types/api";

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

const formatEndsAt = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function OfferCountdown({ endsAt }: { endsAt: string }) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(endsAt).getTime();

    const update = () => setRemaining(Math.max(0, target - Date.now()));
    update();

    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (remaining === null) {
    return null;
  }

  if (remaining <= 0) {
    return (
      <p className="text-sm font-medium text-white/90">This offer has ended</p>
    );
  }

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const units = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Mins", value: minutes },
    { label: "Secs", value: seconds },
  ];

  return (
    <div className="flex items-center gap-2">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="flex min-w-14 flex-col items-center rounded-lg bg-white/15 px-2.5 py-2 backdrop-blur-sm"
        >
          <span className="text-lg font-bold leading-none tabular-nums">
            {String(unit.value).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-wide text-white/80">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function OfferProductCard({ offer }: { offer: WeeklyDiscountOffer }) {
  const { addItem } = useCart();
  const product = offer.product;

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
  const image = getImage(product);
  const price =
    selectedVariant?.effectivePrice ??
    selectedVariant?.price ??
    product.minPrice;
  const originalPrice =
    selectedVariant?.originalPrice ??
    selectedVariant?.price ??
    product.originalMinPrice ??
    null;
  const hasDiscount =
    originalPrice != null && price != null && originalPrice > price;
  const discountPercent =
    selectedVariant?.discountPercent ?? offer.discountPercent;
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
      toast.success("Added to cart");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not add this item to your cart.",
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="relative flex flex-col rounded-xl border bg-card p-4 transition-shadow hover:shadow-md">
      <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1">
        {discountPercent > 0 ? (
          <span className="rounded-md bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-sm">
            -{discountPercent}%
          </span>
        ) : null}
        <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
          Weekly Discount
        </span>
      </div>

      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative h-40 w-full overflow-hidden pt-4">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>

      <p className="mt-3 text-xs text-muted-foreground">
        {product.category.name}
      </p>
      <Link
        href={`/product/${product.slug}`}
        className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground hover:text-primary"
      >
        {product.name}
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline gap-1.5">
        {hasDiscount && originalPrice != null ? (
          <span className="text-xs text-muted-foreground line-through">
            {formatPrice(originalPrice)}
          </span>
        ) : null}
        <span className="text-lg font-bold text-red-600">
          {price != null ? formatPrice(price) : "Price unavailable"}
        </span>
        {unitLabel ? (
          <span className="text-[11px] text-muted-foreground">
            / {unitLabel}
          </span>
        ) : null}
      </div>

      <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
        <Clock className="size-3" />
        Ends {formatEndsAt(offer.endAt)}
      </p>

      <div className="mt-auto pt-3">
        {variants.length > 1 ? (
          <select
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            aria-label={`Choose variant for ${product.name}`}
            className="mb-2 flex h-8 w-full rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.stock <= 0}
              >
                {variant.label ?? unitLabels[variant.unit] ?? variant.unit}
                {variant.stock <= 0 ? " (Out of stock)" : ""}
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
          {adding ? "Adding…" : outOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
      </div>
    </article>
  );
}

export default function WeeklyDiscountsPage({
  initialOffers,
  current,
}: {
  initialOffers: WeeklyDiscountOffer[];
  current: WeeklyDiscountCurrent | null;
}) {
  const [offers] = useState(initialOffers);
  const [sort, setSort] = useState<"discount" | "ending" | "price" | "newest">(
    "discount",
  );
  const [categoryId, setCategoryId] = useState<string>("all");

  const categories = useMemo(() => {
    const map = new Map<string, string>();

    for (const offer of offers) {
      map.set(offer.product.category.id, offer.product.category.name);
    }

    return [...map.entries()].map(([id, name]) => ({ id, name }));
  }, [offers]);

  const visibleOffers = useMemo(() => {
    const filtered =
      categoryId === "all"
        ? offers
        : offers.filter((offer) => offer.product.category.id === categoryId);

    return [...filtered].sort((first, second) => {
      if (sort === "ending") {
        return (
          new Date(first.endAt).getTime() - new Date(second.endAt).getTime()
        );
      }

      if (sort === "price") {
        return (
          (first.product.minPrice ?? Number.MAX_SAFE_INTEGER) -
          (second.product.minPrice ?? Number.MAX_SAFE_INTEGER)
        );
      }

      if (sort === "newest") {
        return (
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
        );
      }

      return second.discountPercent - first.discountPercent;
    });
  }, [offers, categoryId, sort]);

  const endsAt = current?.endsAt ?? offers[0]?.endAt ?? null;
  const activeCount = current?.activeCount ?? offers.length;
  const maxDiscount =
    current?.maxDiscountPercent ??
    offers.reduce((best, offer) => Math.max(best, offer.discountPercent), 0);

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl text-white shadow-sm">
        {/* Desktop hero background image */}
        <div className="absolute inset-0 hidden lg:block">
          <Image
            src="/weekly-discount.jpeg"
            alt="Fresh groceries and everyday essentials on weekly discount"
            fill
            priority
            sizes="(min-width: 1024px) 100vw, 0vw"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#959247] via-[#6b8e23]/70 to-transparent" />
        </div>

        <div className="relative grid lg:min-h-90 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
          <div className="bg-linear-to-br from-[#75d34d] via-[#8acc69] to-[#82cb52] p-6 sm:p-8 lg:bg-none lg:p-10 xl:p-12">
            <span className="flex items-center gap-2">
              <BadgePercent className="size-4" />
              Limited time offers
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-[42px]">
              Weekly Discount
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">
              Fresh groceries and everyday essentials at special weekly prices.
              Deals are verified by our team and refreshed every week — grab
              them before the countdown ends.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                {activeCount} active offer{activeCount === 1 ? "" : "s"}
              </span>
              {maxDiscount > 0 ? (
                <span className="rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-foreground">
                  Up to {maxDiscount}% OFF
                </span>
              ) : null}
            </div>

            {endsAt ? (
              <div className="z-10 mt-6 ml-auto w-fit rounded-xl border border-white/20 bg-[#1f4514]/55 p-4 shadow-lg backdrop-blur-md lg:absolute lg:right-6 lg:bottom-6 lg:mt-0">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-white/85">
                  <Clock className="size-3.5" />
                  Next offer ends in
                </p>
                <OfferCountdown endsAt={endsAt} />
              </div>
            ) : null}
          </div>

          {/* Mobile / tablet image */}
          <div className="relative h-40 w-full sm:h-48 lg:hidden">
            <Image
              src="/weekly-discount.jpeg"
              alt="Fresh groceries and everyday essentials on weekly discount"
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 0vw"
              className="object-cover object-[72%_center]"
            />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 via-transparent to-transparent" />
          </div>
        </div>
      </div>

      {offers.length === 0 ? (
        <Card className="mt-8 flex flex-col items-center justify-center p-10 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <ShoppingBag className="size-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">
            No weekly discounts right now
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            New weekly offers are added regularly. Check back soon or browse the
            full shop in the meantime.
          </p>
          <Button asChild className="mt-5">
            <Link href="/shop">Browse shop</Link>
          </Button>
        </Card>
      ) : (
        <>
          <div
            id="weekly-offers"
            className="mt-8 flex scroll-mt-24 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div
              className="flex gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Filter weekly discounts by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={categoryId === "all"}
                onClick={() => setCategoryId("all")}
                className={cn(
                  "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  categoryId === "all"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-white text-muted-foreground hover:text-foreground",
                )}
              >
                All offers
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={categoryId === category.id}
                  onClick={() => setCategoryId(category.id)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                    categoryId === category.id
                      ? "bg-primary text-primary-foreground"
                      : "border bg-white text-muted-foreground hover:text-foreground",
                  )}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <select
              value={sort}
              onChange={(event) =>
                setSort(
                  event.target.value as
                    | "discount"
                    | "ending"
                    | "price"
                    | "newest",
                )
              }
              aria-label="Sort weekly discounts"
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-52"
            >
              <option value="discount">Biggest discount</option>
              <option value="ending">Ending soon</option>
              <option value="price">Price: low to high</option>
              <option value="newest">Newest offers</option>
            </select>
          </div>

          {visibleOffers.length === 0 ? (
            <p className="mt-10 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              No weekly discounts in this category yet.
            </p>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleOffers.map((offer) => (
                <OfferProductCard key={offer.id} offer={offer} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
