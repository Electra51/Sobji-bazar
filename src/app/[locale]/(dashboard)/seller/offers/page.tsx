"use client";

import { BadgePercent, Clock, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api, formatPrice } from "@/lib/api";
import type {
  OfferStatus,
  Paginated,
  Product,
  WeeklyDiscountRecord,
} from "@/types/api";

const statusStyles: Record<OfferStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

const toLocalInput = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatDiscount = (offer: WeeklyDiscountRecord) =>
  offer.discountType === "PERCENTAGE"
    ? `${offer.discountValue}% OFF`
    : `${formatPrice(offer.discountValue)} OFF`;

const formatWindow = (offer: WeeklyDiscountRecord) =>
  `${new Date(offer.startAt).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })} – ${new Date(offer.endAt).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })}`;

export default function SellerOffersPage() {
  const [offers, setOffers] = useState<WeeklyDiscountRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [productId, setProductId] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    "PERCENTAGE",
  );
  const [discountValue, setDiscountValue] = useState("");
  const [startAt, setStartAt] = useState(() => toLocalInput(new Date()));
  const [endAt, setEndAt] = useState(() => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    return toLocalInput(nextWeek);
  });

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const [offerData, productData] = await Promise.all([
        api.get<Paginated<WeeklyDiscountRecord>>(
          "/api/v1/weekly-discount/seller?limit=50",
        ),
        api.get<Paginated<Product>>(
          "/api/v1/product/my?limit=100&status=APPROVED",
        ),
      ]);
      setOffers(offerData.items);
      setProducts(productData.items);
      setProductId((current) => current || productData.items[0]?.id || "");
    } catch (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : "Could not load weekly offers.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const submitRequest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const value = Number(discountValue);

    if (!productId) {
      setError("Select an approved product first.");
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setError("Enter a valid discount value.");
      return;
    }

    if (new Date(endAt) <= new Date(startAt)) {
      setError("End date must be after the start date.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post("/api/v1/weekly-discount/seller", {
        productId,
        discountType,
        discountValue: value,
        startAt: new Date(startAt).toISOString(),
        endAt: new Date(endAt).toISOString(),
      });
      toast.success("Weekly discount request sent for admin approval");
      setDiscountValue("");
      await load();
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : "Could not submit the request.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cancelOffer = async (offerId: string) => {
    setPendingId(offerId);

    try {
      await api.delete(`/api/v1/weekly-discount/seller/${offerId}`);
      toast.success("Request cancelled");
      await load();
    } catch (cancelError) {
      toast.error(
        cancelError instanceof ApiError
          ? cancelError.message
          : "Could not cancel the request.",
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly offers"
        description="Request a weekly discount for your approved products. Admin approval is required before it goes live."
      />

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <BadgePercent className="size-5 text-primary" />
          <h2 className="font-semibold">Request a weekly discount</h2>
        </div>

        {products.length === 0 && !loading ? (
          <p className="mt-3 text-sm text-muted-foreground">
            You do not have any approved products yet. Add a product and wait
            for admin approval first.
          </p>
        ) : (
          <form onSubmit={submitRequest} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <Label htmlFor="offer-product">Product</Label>
                <select
                  id="offer-product"
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                      {product.minPrice != null
                        ? ` — ${formatPrice(product.minPrice)}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="offer-type">Discount type</Label>
                <select
                  id="offer-type"
                  value={discountType}
                  onChange={(event) =>
                    setDiscountType(
                      event.target.value as "PERCENTAGE" | "FIXED",
                    )
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed amount (৳)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="offer-value">
                  {discountType === "PERCENTAGE"
                    ? "Discount (%)"
                    : "Discount (৳)"}
                </Label>
                <Input
                  id="offer-value"
                  type="number"
                  min="0.01"
                  step="0.01"
                  max={discountType === "PERCENTAGE" ? 90 : undefined}
                  value={discountValue}
                  onChange={(event) => setDiscountValue(event.target.value)}
                  placeholder={discountType === "PERCENTAGE" ? "15" : "20"}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="offer-start">Starts at</Label>
                <Input
                  id="offer-start"
                  type="datetime-local"
                  value={startAt}
                  onChange={(event) => setStartAt(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="offer-end">Ends at</Label>
                <Input
                  id="offer-end"
                  type="datetime-local"
                  value={endAt}
                  onChange={(event) => setEndAt(event.target.value)}
                  required
                />
              </div>
            </div>

            {error ? (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={submitting || products.length === 0}
            >
              {submitting ? "Submitting…" : "Submit for approval"}
            </Button>
          </form>
        )}
      </Card>

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      ) : offers.length === 0 ? (
        <EmptyState
          title="No weekly discount requests yet"
          description="Submitted requests and their approval status will appear here."
        />
      ) : (
        <div className="space-y-3">
          {offers.map((offer) => {
            const now = Date.now();
            const expired = new Date(offer.endAt).getTime() < now;
            const live =
              offer.status === "APPROVED" &&
              offer.isActive &&
              !expired &&
              new Date(offer.startAt).getTime() <= now;

            return (
              <Card key={offer.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted">
                      {offer.product.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={offer.product.image}
                          alt={offer.product.name}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {offer.product.name}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatDiscount(offer)} · {formatWindow(offer)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {live ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                        Live now
                      </span>
                    ) : expired && offer.status === "APPROVED" ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        Expired
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[offer.status]}`}
                    >
                      {offer.status}
                    </span>
                  </div>
                </div>

                {offer.status === "REJECTED" && offer.rejectionReason ? (
                  <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                    Reason: {offer.rejectionReason}
                  </p>
                ) : null}

                {offer.status === "PENDING" ? (
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pendingId === offer.id}
                      onClick={() => void cancelOffer(offer.id)}
                    >
                      <Trash2 className="size-4" />
                      {pendingId === offer.id
                        ? "Cancelling…"
                        : "Cancel request"}
                    </Button>
                  </div>
                ) : null}

                {offer.status === "APPROVED" && !expired ? (
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    {offer.isActive
                      ? "Discount is applied automatically at checkout while active."
                      : "This discount is currently paused by admin."}
                  </p>
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
