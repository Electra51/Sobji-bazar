import Link from "next/link";

import { Card } from "@/components/ui/card";
import { api, safeApi } from "@/lib/api";
import { categoryShopHref } from "@/lib/links";
import type { Category } from "@/types/api";

export default async function CategorySection() {
  const categories = await safeApi(() =>
    api.get<Category[]>("/api/v1/category/top?limit=6"),
  );

  if (!categories?.length) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-6">
        <h2 className="text-xl font-semibold">Top categories</h2>
        <span className="hidden h-0.5 w-10 shrink-0 rounded-full bg-primary sm:block" />
        <span className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <div className="my-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {categories.map((category) => (
          <Link key={category.id} href={categoryShopHref(category.slug)}>
            <Card className="items-center gap-2 py-5 transition-shadow hover:shadow-md">
              {category.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={category.image}
                  alt=""
                  className="size-11 rounded object-cover"
                />
              ) : (
                <span className="flex size-12 items-center justify-center rounded bg-primary/10 text-lg font-semibold text-primary">
                  {category.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="px-2 text-center text-sm font-medium">
                {category.name}
              </span>
              <span className="text-xs text-muted-foreground">
                {category.quantity ?? 0}{" "}
                {category.quantity === 1 ? "product" : "products"}
              </span>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
