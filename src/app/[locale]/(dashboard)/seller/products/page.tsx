"use client";

import { Link } from '@/i18n/navigation'
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import StatusBadge from "@/components/orders/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError, api, priceRange } from "@/lib/api";
import type { Paginated, Product } from "@/types/api";

const statusOptions = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

export default function SellerProductsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<Product> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    const query = new URLSearchParams({
      page: String(page),
      limit: "10",
    });

    if (status) query.set("status", status);

    api
      .get<Paginated<Product>>(`/api/v1/product/my?${query.toString()}`)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : "Could not load products.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, status]);

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your catalog. Products go live immediately; admin can hide faulty products from the storefront."
        actions={
          <Button asChild>
            <Link href="/seller/products/new">Add product</Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={status === option.value ? "default" : "outline"}
            onClick={() => {
              setStatus(option.value);
              setPage(1);
            }}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title="No products found"
          description="Create your first product to start selling."
          action={
            <Button asChild>
              <Link href="/seller/products/new">Add product</Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Price</th>
                    <th className="px-4 py-3 font-medium">Stock</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((product) => {
                    const stock = product.variants.reduce(
                      (sum, variant) => sum + variant.stock,
                      0,
                    );
                    const lowStockThreshold = product.lowStockThreshold ?? 5;
                    const lowStock = product.variants.some(
                      (variant) =>
                        variant.isActive &&
                        variant.stock > 0 &&
                        variant.stock <= lowStockThreshold,
                    );
                    const prices = product.variants.map(
                      (variant) => variant.price,
                    );
                    const minPrice =
                      product.minPrice ??
                      (prices.length ? Math.min(...prices) : null);
                    const maxPrice =
                      product.maxPrice ??
                      (prices.length ? Math.max(...prices) : null);
                    const image =
                      product.primaryImage ??
                      product.images?.find((item) => item.isPrimary)?.url ??
                      product.images?.[0]?.url ??
                      null;

                    return (
                      <tr key={product.id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={image}
                                alt={product.name}
                                className="size-12 shrink-0 rounded-md object-cover"
                              />
                            ) : (
                              <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
                                No image
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {product.variants.length} variant
                                {product.variants.length === 1 ? "" : "s"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">{product.category.name}</td>
                        <td className="px-4 py-3">
                          {priceRange(minPrice, maxPrice)}
                        </td>
                        <td className="px-4 py-3">
                          <span>{stock}</span>
                          {stock <= 0 ? (
                            <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                              Out of stock
                            </span>
                          ) : lowStock ? (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              Low stock
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3">
                          {product.isHiddenByAdmin ? (
                            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                              Hidden by admin
                            </span>
                          ) : (
                            <StatusBadge status={product.status} />
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/seller/products/${product.id}`}>
                              Edit
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              Page {data.meta.page} of {Math.max(1, data.meta.totalPages)}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
