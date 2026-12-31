"use client";

import { ImagePlus, Pencil, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError, api, uploadFile } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/api";

export default function AdminCategoriesPage() {
  const t = useTranslations("adminContent");
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [image, setImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      setCategories(await api.get<Category[]>("/api/v1/category/admin/all"));
    } catch (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : t("categories.couldNotLoad"),
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setName("");
    setNameBn("");
    setImage("");
    setEditingId(null);
    setError(null);
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setName(category.name);
    setNameBn(category.nameBn ?? "");
    setImage(category.image ?? "");
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setUploading(true);

    try {
      const uploaded = await uploadFile<{ url: string; publicId: string }>(
        "/api/v1/category/upload-image",
        file,
      );
      setImage(uploaded.url);
      toast.success(t("categories.imageUploaded"));
    } catch (uploadError) {
      toast.error(
        uploadError instanceof ApiError
          ? uploadError.message
          : t("categories.couldNotUploadImage"),
      );
    } finally {
      setUploading(false);
    }
  };

  const saveCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError(t("categories.nameRequired"));
      return;
    }

    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = { name: name.trim(), nameBn: nameBn.trim() || null };

      if (editingId) {
        payload.image = image.trim() ? image.trim() : null;
        await api.patch(`/api/v1/category/${editingId}`, payload);
        toast.success(t("categories.updated"));
      } else {
        if (image.trim()) payload.image = image.trim();
        await api.post("/api/v1/category", payload);
        toast.success(t("categories.created"));
      }

      resetForm();
      await load();
    } catch (saveError) {
      setError(
        saveError instanceof ApiError
          ? saveError.message
          : t("categories.couldNotSave"),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (category: Category) => {
    setPendingId(category.id);

    try {
      await api.patch(`/api/v1/category/${category.id}`, {
        isActive: !category.isActive,
      });
      await load();
    } catch (toggleError) {
      toast.error(
        toggleError instanceof ApiError
          ? toggleError.message
          : t("categories.couldNotUpdate"),
      );
    } finally {
      setPendingId(null);
    }
  };

  const removeCategory = async (category: Category) => {
    if (!window.confirm(t("categories.deleteConfirm", { name: category.name })))
      return;

    setPendingId(category.id);

    try {
      await api.delete(`/api/v1/category/${category.id}`);
      toast.success(t("categories.deleted"));
      if (editingId === category.id) {
        resetForm();
      }
      await load();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof ApiError
          ? deleteError.message
          : t("categories.couldNotDelete"),
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title={t("categories.pageTitle")}
        description={t("categories.pageDescription")}
      />

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[0.8fr_1.2fr] lg:grid-rows-[minmax(0,1fr)]">
        <Card className="min-h-0 overflow-y-auto p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">
              {editingId
                ? t("categories.editCategory")
                : t("categories.addCategory")}
            </h2>
            {editingId ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
              >
                {t("categories.cancel")}
              </Button>
            ) : null}
          </div>

          <form className="mt-4 space-y-4" onSubmit={saveCategory}>
            <div className="space-y-2">
              <Label htmlFor="category-name">{t("categories.name")}</Label>
              <Input
                id="category-name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t("categories.namePlaceholder")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-name-bn">
                {t("categories.nameBn")}{" "}
                <span className="text-muted-foreground">
                  {t("common.optional")}
                </span>
              </Label>
              <Input
                id="category-name-bn"
                value={nameBn}
                onChange={(event) => setNameBn(event.target.value)}
                placeholder="যেমন: তাজা সবজি"
              />
            </div>

            <div className="space-y-2">
              <Label>{t("categories.iconLabel")}</Label>
              <div className="flex flex-wrap items-center gap-3">
                {image ? (
                  <div className="relative size-20 overflow-hidden rounded-md border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImage("")}
                      className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white transition-colors hover:bg-black"
                      aria-label={t("categories.removeImageAria")}
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ) : null}

                <label
                  className={cn(
                    "flex size-20 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                    uploading && "pointer-events-none opacity-50",
                  )}
                >
                  <ImagePlus className="size-5" />
                  {uploading
                    ? t("categories.uploading")
                    : t("categories.upload")}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={handleFile}
                  />
                </label>
              </div>

              <p className="text-xs text-muted-foreground">
                {t("categories.uploadHint")}
              </p>
            </div>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? t("categories.saving")
                  : editingId
                    ? t("categories.saveChanges")
                    : t("categories.createCategory")}
              </Button>
              {editingId ? (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  {t("categories.cancel")}
                </Button>
              ) : null}
            </div>
          </form>
        </Card>

        <div className="min-h-0 max-h-[70vh] overflow-y-auto lg:max-h-none">
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : categories.length === 0 ? (
            <EmptyState
              title={t("categories.noCategories")}
              description={t("categories.noCategoriesDesc")}
            />
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-170 text-sm">
                  <thead className="border-b bg-muted/50 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">
                        {t("categories.thIcon")}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t("categories.thCategory")}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t("categories.thProducts")}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t("categories.thActive")}
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        {t("categories.thActions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr key={category.id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          {category.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={category.image}
                              alt=""
                              className="size-9 rounded-md object-cover"
                            />
                          ) : (
                            <div className="flex size-9 items-center justify-center rounded-md bg-muted text-xs font-medium">
                              {category.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{category.name}</p>
                          <p className="text-xs text-muted-foreground">
                            /{category.slug}
                          </p>
                        </td>
                        <td className="px-4 py-3">{category.quantity ?? 0}</td>
                        <td className="px-4 py-3">
                          {category.isActive
                            ? t("categories.yes")
                            : t("categories.no")}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={pendingId === category.id}
                              onClick={() => startEdit(category)}
                            >
                              <Pencil className="size-3.5" />
                              {t("categories.edit")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={pendingId === category.id}
                              onClick={() => void toggleActive(category)}
                            >
                              {category.isActive
                                ? t("categories.hide")
                                : t("categories.show")}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              disabled={pendingId === category.id}
                              onClick={() => void removeCategory(category)}
                            >
                              {t("categories.delete")}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
