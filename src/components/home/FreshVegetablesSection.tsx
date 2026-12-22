import Image from "next/image";

import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import VegetableRail from "./VegetableRail";

export default async function FreshVegetablesSection() {
  const category = await safeApi(() =>
    api.get<Category>("/api/v1/category/vegetables"),
  );

  let items: Product[] = [];
  let sectionTitle = "Fresh Picks";

  if (category) {
    const data = await safeApi(() =>
      api.get<Paginated<Product>>(
        `/api/v1/product?categoryId=${category.id}&limit=12&sort=newest`,
      ),
    );
    items = data?.items ?? [];

    if (items.length > 0) {
      sectionTitle = `Fresh ${category.name}`;
    }
  }

  if (items.length === 0) {
    const data = await safeApi(() =>
      api.get<Paginated<Product>>("/api/v1/product?limit=12&sort=newest"),
    );
    items = data?.items ?? [];
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#6b8e23] via-[#83bd0f] to-[#86ba1d]">
        <div className="grid items-center gap-6 px-6 py-7 sm:grid-cols-[1fr_auto] sm:px-10 sm:py-8 lg:px-14">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {sectionTitle}
          </h2>

          <div className="relative hidden h-32 w-[340px] overflow-hidden rounded-xl border-2 border-white/25 shadow-lg sm:block lg:h-36 lg:w-[440px]">
            <Image
              src="/images/shop1.jpg"
              alt="Fresh vegetables"
              fill
              sizes="(min-width: 1024px) 30vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <VegetableRail products={items} />
    </section>
  );
}
