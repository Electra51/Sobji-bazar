import { api, safeApi } from "@/lib/api";
import type { Paginated, Product } from "@/types/api";
import FeaturedCategoryRail from "./FeaturedCategoryRail";

const snackPattern = /snack|noodle|pasta|packaged|canned|beverage|drink|juice/i;

export default async function SnacksSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>("/api/v1/product?limit=50&sort=newest"),
  );

  const all = products?.items ?? [];

  if (all.length === 0) {
    return null;
  }

  const matched = all.filter(
    (product) =>
      snackPattern.test(product.category.name) ||
      snackPattern.test(product.category.slug),
  );

  const items = (matched.length > 0 ? matched : all).slice(0, 12);

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-start flex justify-center items-center gap-5">
        <h2 className="text-xl font-semibold">Snacks, Noodles &amp; More</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <FeaturedCategoryRail
        products={items}
        label="Snacks, noodles and more products"
      />
    </section>
  );
}
