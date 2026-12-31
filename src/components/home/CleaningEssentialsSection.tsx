import { getTranslations } from "next-intl/server";

import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import FeaturedCategoryRail from "./FeaturedCategoryRail";

const HOUSEHOLD_CLEANING_SLUG = "household-cleaning";
const householdCleaningPattern = /household|cleaning/i;

export default async function CleaningEssentialsSection() {
  const t = await getTranslations()
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const category = categories?.find(
    (item) =>
      item.slug === HOUSEHOLD_CLEANING_SLUG ||
      householdCleaningPattern.test(item.name),
  );

  if (!category) {
    return null;
  }

  const products = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryId=${category.id}&limit=6&sort=newest`,
    ),
  );

  const items = (products?.items ?? []).slice(0, 6);

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-start flex justify-center items-center gap-5">
        <h2 className="text-xl font-semibold">{t('home.cleaningEssentials')}</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <FeaturedCategoryRail
        products={items}
        label="Everyday cleaning essentials products"
      />
    </section>
  );
}
