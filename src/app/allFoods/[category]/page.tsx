import type { Metadata } from "next";

import AllFoods from "@/components/foods/AllFoods";
import { fetchJson } from "@/lib/api";
import type { Food } from "@/types";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;

  return {
    title: category,
    description: `Browse fresh ${category.toLowerCase()} at Sobji Bazar.`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;
  const foods = await fetchJson<Food[]>(
    `/foods/${encodeURIComponent(category)}`,
  );

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-semibold capitalize">{category}</h1>

      {foods === null ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          Could not load products. Make sure the API is running at{" "}
          {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}.
        </p>
      ) : foods.length === 0 ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          No products found in this category yet.
        </p>
      ) : (
        <AllFoods foods={foods} />
      )}
    </section>
  );
}
