import { api, safeApi } from "@/lib/api";
import type { Category, Paginated, Product } from "@/types/api";
import RecommendedRail from "./RecommendedRail";

const spicePattern = /spice|masala|moshla/i;
const cookingPattern = /cooking/i;

export default async function SpiceSection() {
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category"),
  );

  const spiceCategory =
    categories?.find(
      (category) =>
        spicePattern.test(category.name) || spicePattern.test(category.slug),
    ) ??
    categories?.find(
      (category) =>
        cookingPattern.test(category.name) ||
        cookingPattern.test(category.slug),
    );

  let items: Product[] = [];

  if (spiceCategory) {
    const data = await safeApi(() =>
      api.get<Paginated<Product>>(
        `/api/v1/product?categoryId=${spiceCategory.id}&limit=12&sort=newest`,
      ),
    );
    items = data?.items ?? [];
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
      <div className="text-start">
        <h2 className="flex items-start justify-start gap-2 text-xl font-bold tracking-wide text-foreground sm:text-2xl">
          Spice Up Your Cooking Game
        </h2>
      </div>

      <RecommendedRail products={items} />
    </section>
  );
}
