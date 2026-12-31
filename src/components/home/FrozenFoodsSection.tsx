import { getTranslations } from "next-intl/server";

import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import FeaturedCategoryRail from "./FeaturedCategoryRail";

const FROZEN_FOODS_SLUG = "frozen-foods";
const frozenPattern = /frozen/i;

export default async function FrozenFoodsSection() {
  const t = await getTranslations()
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const category = categories?.find(
    (item) => item.slug === FROZEN_FOODS_SLUG || frozenPattern.test(item.name),
  );

  if (!category) {
    return null;
  }

  const data = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryId=${category.id}&limit=8&sort=newest`,
    ),
  );

  const items = (data?.items ?? []).slice(0, 8);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-start flex justify-center items-center gap-5">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          {t('home.frozenFoods')}
        </h2>

        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <FeaturedCategoryRail products={items} label="Frozen foods products" />
    </section>
  );
}
