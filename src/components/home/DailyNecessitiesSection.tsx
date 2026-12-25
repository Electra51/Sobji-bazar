import Image from "next/image";

import { api, safeApi } from "@/lib/api";
import type { Paginated, Product } from "@/types/api";
import DailyNecessitiesTabs from "./DailyNecessitiesTabs";

export default async function DailyNecessitiesSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>("/api/v1/product?limit=50&sort=newest"),
  );

  const items = products?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  const groupsMap = new Map<
    string,
    { category: Product["category"]; products: Product[] }
  >();

  for (const product of items) {
    const category = product.category;
    const existing = groupsMap.get(category.id);

    if (existing) {
      existing.products.push(product);
    } else {
      groupsMap.set(category.id, { category, products: [product] });
    }
  }

  const groups = [...groupsMap.values()]
    .sort((first, second) => second.products.length - first.products.length)
    .slice(0, 4);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="relative hidden min-h-90 w-75 shrink-0 overflow-hidden rounded-xl lg:block xl:w-82.5">
          <Image
            src="/images/shop.jpg"
            alt="Daily necessities"
            fill
            sizes="(min-width: 1280px) 25vw, 300px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />
          <div className="absolute right-4 bottom-4 left-4 rounded-full bg-yellow-400 px-4 py-2.5 text-center text-sm font-bold tracking-wide text-foreground uppercase shadow-md">
            Daily Necessities
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <DailyNecessitiesTabs groups={groups} />
        </div>
      </div>
    </section>
  );
}
