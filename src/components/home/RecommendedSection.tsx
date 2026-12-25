import { api, safeApi } from "@/lib/api";
import type { Paginated, Product } from "@/types/api";
import RecommendedRail from "./RecommendedRail";

export default async function RecommendedSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>("/api/v1/product?limit=12&sort=newest"),
  );

  const items = products?.items ?? [];

  if (items.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-start flex justify-center items-center gap-5">
        <h2 className="text-xl font-semibold">Recommended for you</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <RecommendedRail products={items} />
    </section>
  );
}
