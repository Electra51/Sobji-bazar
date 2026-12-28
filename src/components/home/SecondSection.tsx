import { ArrowRight, CheckCircle2, Leaf } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import FeaturedCategoryRail from "./FeaturedCategoryRail";

const highlights = [
  "No added preservatives",
  "Quality checked daily",
  "Delivered fresh to your door",
];

const MEAT_FISH_SLUG = "meat-fish";
const meatFishPattern = /meat|fish/i;

export default async function SecondSection() {
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const category = categories?.find(
    (item) =>
      item.slug === MEAT_FISH_SLUG || meatFishPattern.test(item.name),
  );

  let items: Product[] = [];

  if (category) {
    const data = await safeApi(() =>
      api.get<Paginated<Product>>(
        `/api/v1/product?categoryId=${category.id}&limit=8&sort=newest`,
      ),
    );
    items = (data?.items ?? []).slice(0, 8);
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-3xl bg-linear-to-br from-[#faf9ee] via-[#f2f6dd] to-[#aae772]">
        {/* <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <div className="absolute -top-24 -left-20 size-72 rounded-full bg-white/60 blur-3xl" />
          <div className="absolute right-1/3 -bottom-24 size-64 rounded-full bg-[#b9dd96]/40 blur-3xl" />
        </div> */}

        <div className="relative grid items-stretch lg:grid-cols-[1.05fr_0.95fr]">
          <div className="flex flex-col justify-center px-6 py-9 sm:px-10 sm:py-10 lg:px-14 lg:py-5">
            <h2 className="text-[22px] font-extrabold leading-tight tracking-tight text-[#1d3308] sm:text-4xl lg:text-[30px]">
              100% Natural Product
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#3c5524] sm:text-base">
              Fresh meat, fish, chicken and everyday essentials sourced from
              trusted local sellers — carefully selected for your family&apos;s
              table.
            </p>

            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#33501b]">
              {highlights.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-7">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link
                  href={
                    category
                      ? `/shop?category=${encodeURIComponent(category.slug)}`
                      : "/shop"
                  }
                >
                  See More
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative min-h-62.5 sm:min-h-75 lg:min-h-95">
            <div className="pointer-events-none absolute inset-x-0 top-0 bottom-0 lg:-top-14">
              <Image
                src="/meat-fish.png"
                alt="Fresh meat, fish and chicken"
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-contain object-bottom-right drop-shadow-xl"
              />
            </div>

            <span className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#2f4a13] shadow-sm backdrop-blur sm:bottom-5 sm:left-5">
              <Leaf className="size-3.5 text-primary" />
              Farm Fresh Quality
            </span>
          </div>
        </div>
      </div>

      {items.length > 0 ? (
        <FeaturedCategoryRail
          products={items}
          label="Meat and fish products"
        />
      ) : null}
    </section>
  );
}
