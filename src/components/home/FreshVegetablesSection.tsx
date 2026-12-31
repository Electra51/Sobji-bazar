import { ArrowRight, Leaf, Truck } from "lucide-react";
import Image from "next/image";
import { Link } from '@/i18n/navigation'

import { getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import VegetableRail from "./VegetableRail";

export default async function FreshVegetablesSection() {
  const t = await getTranslations()
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const category =
    categories?.find((item) => item.slug === "fresh-vegetables") ??
    categories?.find((item) => /fresh vegetable/i.test(item.name));

  if (!category) {
    return null;
  }

  const data = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryId=${category.id}&limit=12&sort=newest`,
    ),
  );
  const items = data?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  const categoryHref = `/shop?category=${encodeURIComponent(category.slug)}`;

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#f3f9ec] via-[#e6f4d8] to-[#d4ecbf]">
        <div className="pointer-events-none absolute -top-20 -left-16 size-64 rounded-full bg-white/50 blur-2xl" />
        <div className="pointer-events-none absolute -right-16 -bottom-24 size-72 rounded-full bg-[#b9dd96]/50 blur-3xl" />
        <div className="pointer-events-none absolute top-8 right-1/3 size-24 rounded-full border border-white/60" />

        <div className="relative grid items-center gap-8 px-6 py-8 sm:grid-cols-[1.05fr_0.95fr] sm:px-10 sm:py-10 lg:px-14 lg:py-12">
          <div>
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#1d3308] sm:text-4xl lg:text-5xl">
              {t('home.freshVegetables')}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#3c5524] sm:text-base">
              {t('home.freshVegetablesDesc')}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link href={categoryHref}>
                  {t('home.shopVegetables')}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#33501b]">
                <span className="inline-flex items-center gap-1.5">
                  <Leaf className="size-3.5 text-primary" />
                  {t('home.freshSubBadge')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="size-3.5 text-primary" />
                  {t('home.deliveryInHours')}
                </span>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="pointer-events-none absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55 blur-xl sm:size-64 lg:size-72" />

            <Image
              src="/vegetables-section.png"
              alt={t('home.vegetablesAlt')}
              width={626}
              height={352}
              priority
              sizes="(min-width: 1024px) 42vw, 90vw"
              className="relative z-10 h-auto w-full max-w-107.5 drop-shadow-xl transition-transform duration-500 hover:scale-105 lg:max-w-120"
            />

            <span className="absolute top-2 right-2 z-20 hidden items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#2f4a13] shadow-md backdrop-blur sm:inline-flex">
              <Leaf className="size-3.5 text-primary" />
              {t('home.freshBadge')}
            </span>
          </div>
        </div>
      </div>

      <VegetableRail products={items} />
    </section>
  );
}
