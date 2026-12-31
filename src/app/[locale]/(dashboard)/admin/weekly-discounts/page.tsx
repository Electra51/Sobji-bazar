"use client";

import { BadgePercent, Check, Pause, Play, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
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

const statusTabs: Array<{ value: "" | OfferStatus; labelKey: string }> = [
  { value: "", labelKey: "all" },
  { value: "PENDING", labelKey: "PENDING" },
  { value: "APPROVED", labelKey: "APPROVED" },
  { value: "REJECTED", labelKey: "REJECTED" },
];

const toLocalInput = (date: Date) => {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const formatDiscount = (offer: WeeklyDiscountRecord, offSuffix: string) =>
  offer.discountType === "PERCENTAGE"
    ? `${offer.discountValue}% ${offSuffix}`
    : `${formatPrice(offer.discountValue)} ${offSuffix}`;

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
  const t = useTranslations("adminContent");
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
          : t("weeklyDiscounts.couldNotLoad"),
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, t]);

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
      setError(t("weeklyDiscounts.selectProduct"));
      return;
    }

    if (!Number.isFinite(value) || value <= 0) {
      setError(t("weeklyDiscounts.validValue"));
      return;
    }

    if (new Date(endAt) <= new Date(startAt)) {
      setError(t("weeklyDiscounts.endAfterStart"));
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
      toast.success(t("weeklyDiscounts.createdLive"));
      setDiscountValue("");
      await loadOffers();
    } catch (createError) {
      setError(
        createError instanceof ApiError
          ? createError.message
          : t("weeklyDiscounts.couldNotCreate"),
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
          : t("weeklyDiscounts.couldNotUpdate"),
      );
    } finally {
      setPendingId(null);
    }
  };

  const submitReject = async (offerId: string) => {
    const reason = rejectReason.trim();

    if (reason.length < 3) {
      toast.error(t("weeklyDiscounts.writeReason"));
      return;
    }

    await updateOffer(
      offerId,
      { status: "REJECTED", rejectionReason: reason },
      t("weeklyDiscounts.requestRejected"),
    );
  };

  const deleteOffer = async (offer: WeeklyDiscountRecord) => {
    if (
      !window.confirm(
        t("weeklyDiscounts.deleteConfirm", { name: offer.product.name }),
      )
    ) {
      return;
    }

    setPendingId(offer.id);

    try {
      await api.delete(`/api/v1/weekly-discount/admin/${offer.id}`);
      toast.success(t("weeklyDiscounts.deleted"));
      await loadOffers();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof ApiError
          ? deleteError.message
          : t("weeklyDiscounts.couldNotDelete"),
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("weeklyDiscounts.pageTitle")}
        description={t("weeklyDiscounts.pageDescription")}
      />

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <BadgePercent className="size-5 text-primary" />
          <h2 className="font-semibold">{t("weeklyDiscounts.createTitle")}</h2>
        </div>

        {products.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("weeklyDiscounts.noApproved")}
          </p>
        ) : (
          <form onSubmit={createOffer} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5 lg:col-span-2">
                <Label htmlFor="admin-offer-product">
                  {t("weeklyDiscounts.product")}
                </Label>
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
                <Label htmlFor="admin-offer-type">
                  {t("weeklyDiscounts.discountType")}
                </Label>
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
                  <option value="PERCENTAGE">
                    {t("weeklyDiscounts.percentage")}
                  </option>
                  <option value="FIXED">
                    {t("weeklyDiscounts.fixed")}
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-offer-value">
                  {discountType === "PERCENTAGE"
                    ? t("weeklyDiscounts.discountPercent")
                    : t("weeklyDiscounts.discountFixed")}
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
                <Label htmlFor="admin-offer-start">
                  {t("weeklyDiscounts.startsAt")}
                </Label>
                <Input
                  id="admin-offer-start"
                  type="datetime-local"
                  value={startAt}
                  onChange={(event) => setStartAt(event.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-offer-end">
                  {t("weeklyDiscounts.endsAt")}
                </Label>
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
              {submitting
                ? t("weeklyDiscounts.creating")
                : t("weeklyDiscounts.createDiscount")}
            </Button>
          </form>
        )}
      </Card>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label={t("weeklyDiscounts.filterAria")}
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
            {t(`weeklyDiscounts.status.${tab.labelKey}`)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      ) : offers.length === 0 ? (
        <EmptyState
          title={t("weeklyDiscounts.noDiscounts")}
          description={t("weeklyDiscounts.noDiscountsDesc")}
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
                        {formatDiscount(
                          offer,
                          t("weeklyDiscounts.offSuffix"),
                        )}{" "}
                        · {formatWindow(offer)}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {offer.seller?.name
                          ? `${t("weeklyDiscounts.seller")} ${offer.seller.name}`
                          : `${t("weeklyDiscounts.seller")} —`}
                        {offer.requestedBy
                          ? ` · ${t("weeklyDiscounts.requestedBy", {
                              name: offer.requestedBy.name,
                            })}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {live ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-white">
                        {t("weeklyDiscounts.liveNow")}
                      </span>
                    ) : expired && offer.status === "APPROVED" ? (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        {t("weeklyDiscounts.expired")}
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusStyles[offer.status]}`}
                    >
                      {t(`weeklyDiscounts.status.${offer.status}`)}
                    </span>
                  </div>
                </div>

                {offer.status === "REJECTED" && offer.rejectionReason ? (
                  <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                    {t("weeklyDiscounts.reason")} {offer.rejectionReason}
                  </p>
                ) : null}

                {rejectingId === offer.id ? (
                  <div className="mt-3 space-y-2">
                    <Textarea
                      rows={2}
                      value={rejectReason}
                      onChange={(event) => setRejectReason(event.target.value)}
                      placeholder={t("weeklyDiscounts.rejectPlaceholder")}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={pendingId === offer.id}
                        onClick={() => void submitReject(offer.id)}
                      >
                        {pendingId === offer.id
                          ? t("weeklyDiscounts.rejecting")
                          : t("weeklyDiscounts.confirmReject")}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setRejectingId(null);
                          setRejectReason("");
                        }}
                      >
                        {t("weeklyDiscounts.cancel")}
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
                            t("weeklyDiscounts.approvedToast"),
                          )
                        }
                      >
                        <Check className="size-4" />
                        {t("weeklyDiscounts.approve")}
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
                        {t("weeklyDiscounts.reject")}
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
                              ? t("weeklyDiscounts.paused")
                              : t("weeklyDiscounts.resumed"),
                          )
                        }
                      >
                        {offer.isActive ? (
                          <>
                            <Pause className="size-4" />
                            {t("weeklyDiscounts.pause")}
                          </>
                        ) : (
                          <>
                            <Play className="size-4" />
                            {t("weeklyDiscounts.resume")}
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
                      {t("weeklyDiscounts.delete")}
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
