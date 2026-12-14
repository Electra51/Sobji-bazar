import type { Metadata } from "next";

import FoodDetails from "@/components/foods/FoodDetails";
import { fetchJson } from "@/lib/api";
import type { Food } from "@/types";

interface FoodDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: FoodDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const food = await fetchJson<Food>(`/food/${encodeURIComponent(id)}`);

  return {
    title: food?.title ?? "Product details",
    description: food?.detail?.slice(0, 150),
  };
}

export default async function FoodDetailsPage({
  params,
}: FoodDetailsPageProps) {
  const { id } = await params;
  const food = await fetchJson<Food>(`/food/${encodeURIComponent(id)}`);

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8">
      {food === null ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          Product details are unavailable right now. Make sure the API is
          running at{" "}
          {process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"}.
        </p>
      ) : (
        <FoodDetails food={food} />
      )}
    </section>
  );
}
