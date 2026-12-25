"use client";

import { BadgePercent, Check, Pause, Play, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api, formatPrice } from "@/lib/api";
import { cn } from "@/lib/utils";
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

const statusTabs: Array<{ value: "" | OfferStatus; label: string }> = [
  { value: "", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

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

export default function AdminWeeklyDiscountsPage() {
  const [statusFilter, setStatusFilter] = useState<"" | OfferStatus>("");
  const [offers, setOffers] = useState<WeeklyDiscountRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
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

  const loadOffers = useCallback(async () => {
    setLoading(true);

    try {
      const query = new URLSearchParams({ limit: "50" });

      if (statusFilter) query.set("status", statusFilter);

      const data = await api.get<Paginated<WeeklyDiscountRecord>>(
        `/api/v1/weekly-discount/admin?${query.toString()}`,
      );
      setOffers(data.items);
    } catch (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : "Could not load weekly discounts.",
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const loadProducts = useCallback(async () => {
    try {
      const data = await api.get<Paginated<Product>>(
        "/api/v1/product/admin?limit=100&status=APPROVED",
      );
      setProducts(data.items);
      setProductId((current) => current || data.items[0]?.id || "");
    } catch {
      // Product list is only needed for the create form.
    }
  }, []);

  useEffect(() => {
    void loadOffers();
  }, [loadOffers]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const createOffer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const value = Number(discountValue);

    if (!productId) {
      setError("Select a product first.");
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
      await api.post("/api/v1/weekly-discount/admin", {
        productId,
        discountType,
        discountValue: value,
        startAt: new Date(startAt).toISOString(),
        endAt: new Date(endAt).toISOString(),
      });
      toast.success("Weekly discount created and live");
      setDiscountValue("");
      await loadOffers();
    } catch (createError) {
      setError(
        createError instanceof ApiError
          ? createError.message
          : "Could not create the weekly discount.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateOffer = async (
    offerId: string,
    payload: Record<string, unknown>,
    successMessage: string,
  ) => {
    setPendingId(offerId);

    try {
      await api.patch(`/api/v1/weekly-discount/admin/${offerId}`, payload);
      toast.success(successMessage);
      setRejectingId(null);
      setRejectReason("");
      await loadOffers();
    } catch (updateError) {
      toast.error(
        updateError instanceof ApiError
          ? updateError.message
          : "Could not update the weekly discount.",
      );
    } finally {
      setPendingId(null);
    }
  };

  const submitReject = async (offerId: string) => {
    const reason = rejectReason.trim();

    if (reason.length < 3) {
      toast.error("Please write a rejection reason.");
      return;
    }

    await updateOffer(
      offerId,
      { status: "REJECTED", rejectionReason: reason },
      "Request rejected",
    );
  };

  const deleteOffer = async (offer: WeeklyDiscountRecord) => {
    if (
      !window.confirm(
        `Delete the weekly discount for "${offer.product.name}"? This cannot be undone.`,
      )
    ) {
      return;
    }

    setPendingId(offer.id);

    try {
      await api.delete(`/api/v1/weekly-discount/admin/${offer.id}`);
      toast.success("Weekly discount deleted");
      await loadOffers();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof ApiError
          ? deleteError.message
          : "Could not delete the weekly discount.",
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly discounts"
        description="Create and review time-limited product discounts shown on the Weekly Discount page."
      />

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <BadgePercent className="size-5 text-primary" />
          <h2 className="font-semibold">Create weekly discount</h2>
        </div>

        {products.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No approved products are available yet.
          </p>
        ) : (
          <form onSubmit={createOffer} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <Label htmlFor="admin-offer-product">Product</Label>
                <select
                  id="admin-offer-product"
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
                <Label htmlFor="admin-offer-type">Discount type</Label>
                <select
                  id="admin-offer-type"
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
                <Label htmlFor="admin-offer-value">
                  {discountType === "PERCENTAGE"
                    ? "Discount (%)"
                    : "Discount (৳)"}
                </Label>
                <Input
                  id="admin-offer-value"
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
                <Label htmlFor="admin-offer-start">Starts at</Label>
                <Input
                  id="admin-offer-start"
                  type="datetime-local"
                  value={startAt}
                  onChange={(event) => setStartAt(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-offer-end">Ends at</Label>
                <Input
                  id="admin-offer-end"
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

            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating…" : "Create discount"}
            </Button>
          </form>
        )}
      </Card>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filter weekly discounts by status"
      >
        {statusTabs.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              statusFilter === tab.value
                ? "bg-primary text-primary-foreground"
                : "border bg-white text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      ) : offers.length === 0 ? (
        <EmptyState
          title="No weekly discounts found"
          description="Create one above or wait for seller requests."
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
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {offer.seller?.name
                          ? `Seller: ${offer.seller.name}`
                          : "Seller: —"}
                        {offer.requestedBy
                          ? ` · Requested by ${offer.requestedBy.name}`
                          : ""}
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

                {rejectingId === offer.id ? (
                  <div className="mt-3 space-y-2">
                    <Textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(event) => setRejectReason(event.target.value)}
                      placeholder="Write a reason for rejecting this request…"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={pendingId === offer.id}
                        onClick={() => void submitReject(offer.id)}
                      >
                        {pendingId === offer.id
                          ? "Rejecting…"
                          : "Confirm reject"}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectReason("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {offer.status !== "APPROVED" ? (
                      <Button
                        size="sm"
                        disabled={pendingId === offer.id}
                        onClick={() =>
                          void updateOffer(
                            offer.id,
                            { status: "APPROVED", isActive: true },
                            "Weekly discount approved",
                          )
                        }
                      >
                        <Check className="size-4" />
                        Approve
                      </Button>
                    ) : null}

                    {offer.status !== "REJECTED" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pendingId === offer.id}
                        onClick={() => {
                          setRejectingId(offer.id);
                          setRejectReason("");
                        }}
                      >
                        <X className="size-4" />
                        Reject
                      </Button>
                    ) : null}

                    {offer.status === "APPROVED" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pendingId === offer.id}
                        onClick={() =>
                          void updateOffer(
                            offer.id,
                            { isActive: !offer.isActive },
                            offer.isActive
                              ? "Weekly discount paused"
                              : "Weekly discount resumed",
                          )
                        }
                      >
                        {offer.isActive ? (
                          <>
                            <Pause className="size-4" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="size-4" />
                            Resume
                          </>
                        )}
                      </Button>
                    ) : null}

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      disabled={pendingId === offer.id}
                      onClick={() => void deleteOffer(offer)}
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
