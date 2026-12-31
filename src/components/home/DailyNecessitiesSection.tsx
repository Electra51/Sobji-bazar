import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import DailyNecessitiesTabs from "./DailyNecessitiesTabs";

type CategoryGroup = {
  category: Product["category"];
  products: Product[];
};

/**
 * Daily Necessities only shows staple categories that do not already have
 * their own dedicated section on the homepage (vegetables, fruits, frozen,
 * cleaning, spices, meat & fish are shown elsewhere).
 */
const STAPLE_MATCHERS: Array<(category: Category) => boolean> = [
  (category) =>
    category.slug === "rice-dal-pulses" ||
    /rice|dal|pulse/i.test(category.name),
  (category) =>
    category.slug === "cooking-essentials" || /cooking/i.test(category.name),
  (category) =>
    category.slug === "dairy-eggs" || /dairy|egg/i.test(category.name),
  (category) =>
    category.slug === "beverages" ||
    category.slug === "packaged-canned-foods" ||
    /beverage|packaged|canned/i.test(category.name),
];

export default async function DailyNecessitiesSection() {
  const t = await getTranslations()
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const chosenIds = new Set<string>();
  const chosenCategories: Category[] = [];

  for (const matcher of STAPLE_MATCHERS) {
    const category = (categories ?? []).find(
      (item) => !chosenIds.has(item.id) && matcher(item),
    );

    if (category) {
      chosenIds.add(category.id);
      chosenCategories.push(category);
    }
  }

  if (chosenCategories.length === 0) {
    return null;
  }

  const groups = (
    await Promise.all(
      chosenCategories.map(async (category) => {
        const data = await safeApi(() =>
          api.get<Paginated<Product>>(
            `/api/v1/product?categoryId=${category.id}&limit=20&sort=newest`,
          ),
        );
        const products = data?.items ?? [];

        if (products.length === 0) {
          return null;
        }

        return {
          category: {
            id: category.id,
            name: category.name,
            slug: category.slug,
          },
          products,
        } satisfies CategoryGroup;
      }),
    )
  ).filter((group): group is CategoryGroup => group !== null);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <div className="relative hidden min-h-90 w-75 shrink-0 overflow-hidden rounded-xl lg:block xl:w-77">
          <Image
            src="/daily necessities.jpeg"
            alt={t('home.dailyNecessitiesAlt')}
            fill
            sizes="(min-width: 1280px) 25vw, 300px"
            className="object-fit"
          />
        </div>

        <div className="min-w-0 flex-1">
          <DailyNecessitiesTabs groups={groups} />
        </div>
      </div>
    </section>
  );
}
