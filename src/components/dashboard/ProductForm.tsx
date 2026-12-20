"use client";

import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, api, uploadFile } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category, Product, ProductUnit } from "@/types/api";

const units: ProductUnit[] = ["KG", "GRAM", "PIECE", "PACK", "LITRE", "ML"];

interface VariantRow {
  id?: string;
  label: string;
  unit: ProductUnit;
  price: string;
  mrp: string;
  stock: string;
  isDefault: boolean;
}

const emptyVariant: VariantRow = {
  label: "",
  unit: "KG",
  price: "",
  mrp: "",
  stock: "",
  isDefault: true,
};

export default function ProductForm({
  product,
  categories,
}: {
  product?: Product;
  categories: Category[];
}) {
  const router = useRouter();

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [specifications, setSpecifications] = useState(
    product?.specifications ?? "",
  );
  const [benefits, setBenefits] = useState(product?.benefits ?? "");
  const [instructions, setInstructions] = useState(product?.instructions ?? "");
  const [details, setDetails] = useState(product?.details ?? "");
  const [categoryId, setCategoryId] = useState(product?.category.id ?? "");
  const [images, setImages] = useState<string[]>(
    product?.images.map((image) => image.url) ?? [],
  );
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [variants, setVariants] = useState<VariantRow[]>(
    product?.variants.length
      ? product.variants.map((variant) => ({
          id: variant.id,
          label: variant.label ?? "",
          unit: variant.unit,
          price: String(variant.price),
          mrp: variant.mrp != null ? String(variant.mrp) : "",
          stock: String(variant.stock),
          isDefault: variant.isDefault,
        }))
      : [emptyVariant],
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateVariant = <K extends keyof VariantRow>(
    index: number,
    field: K,
    value: VariantRow[K],
  ) => {
    setVariants((current) =>
      current.map((row, rowIndex) =>
        rowIndex === index ? { ...row, [field]: value } : row,
      ),
    );
  };

  const addVariant = () => {
    setVariants((current) => [
      ...current,
      { ...emptyVariant, isDefault: false },
    ]);
  };

  const removeVariant = (index: number) => {
    setVariants((current) =>
      current.length > 1
        ? current.filter((_, rowIndex) => rowIndex !== index)
        : current,
    );
  };

  const markDefault = (index: number) => {
    setVariants((current) =>
      current.map((row, rowIndex) => ({
        ...row,
        isDefault: rowIndex === index,
      })),
    );
  };

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length === 0) return;

    const remaining = 10 - images.length;

    if (remaining <= 0) {
      toast.error("You can upload up to 10 images.");
      return;
    }

    const selected = files.slice(0, remaining);

    if (files.length > remaining) {
      toast.error(`Only ${remaining} more image(s) can be added.`);
    }

    setUploading(true);

    try {
      const uploaded = await Promise.all(
        selected.map((file) =>
          uploadFile<{ url: string; publicId: string }>(
            "/api/v1/product/upload-image",
            file,
          ),
        ),
      );

      setImages((current) => [...current, ...uploaded.map((item) => item.url)]);
      toast.success(
        `${uploaded.length} image${uploaded.length === 1 ? "" : "s"} uploaded`,
      );
    } catch (uploadError) {
      toast.error(
        uploadError instanceof ApiError
          ? uploadError.message
          : "Could not upload the image.",
      );
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    setImages((current) => current.filter((image) => image !== url));
  };

  const addImageUrl = () => {
    const value = imageUrl.trim();

    if (!value) return;

    if (images.includes(value)) {
      toast.error("That image is already added.");
      return;
    }

    if (images.length >= 10) {
      toast.error("You can add up to 10 images.");
      return;
    }

    setImages((current) => [...current, value]);
    setImageUrl("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!categoryId) {
      setError("Please choose a category.");
      return;
    }

    const parsedVariants = variants.map((variant) => ({
      ...(variant.id ? { id: variant.id } : {}),
      label: variant.label.trim() || undefined,
      unit: variant.unit,
      price: Number(variant.price),
      mrp: variant.mrp.trim() ? Number(variant.mrp) : undefined,
      stock: variant.stock.trim() ? Number(variant.stock) : 0,
      isDefault: variant.isDefault,
    }));

    if (
      parsedVariants.some(
        (variant) => !Number.isFinite(variant.price) || variant.price <= 0,
      )
    ) {
      setError("Each variant needs a valid price greater than zero.");
      return;
    }

    const payload: Record<string, unknown> = {
      name: name.trim(),
      description: description.trim() || undefined,
      specifications: specifications.trim() || undefined,
      benefits: benefits.trim() || undefined,
      instructions: instructions.trim() || undefined,
      details: details.trim() || undefined,
      categoryId,
      variants: parsedVariants,
    };

    if (product) {
      payload.images = images;
      payload.isActive = isActive;
    } else if (images.length > 0) {
      payload.images = images;
    }

    setSubmitting(true);

    try {
      if (product) {
        await api.patch<Product>(`/api/v1/product/my/${product.id}`, payload);
        toast.success("Product updated. It will be reviewed again.");
      } else {
        await api.post<Product>("/api/v1/product", payload);
        toast.success("Product submitted for review.");
      }

      router.push("/seller/products");
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : "Could not save the product.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-10 w-full">
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Basic details</h2>

          <div className="space-y-2">
            <Label htmlFor="product-name">Product name</Label>
            <Input
              id="product-name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Fresh Tomato"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="product-category">Category</Label>
              <select
                id="product-category"
                required
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {product ? (
              <label className="flex items-center gap-2 self-end pb-2 text-sm">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                />
                Product is active
              </label>
            ) : null}
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Product images</h2>
            <p className="text-xs text-muted-foreground">
              {images.length}/10 images
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {images.map((url) => (
              <div
                key={url}
                className="relative size-40 overflow-hidden rounded-md border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(url)}
                  className="absolute top-1 right-1 rounded-full bg-black/60 p-0.5 text-white transition-colors hover:bg-black"
                  aria-label="Remove image"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}

            <label
              className={cn(
                "flex size-40 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary",
                (uploading || images.length >= 10) &&
                  "pointer-events-none opacity-50",
              )}
            >
              <ImagePlus className="size-5" />
              {uploading ? "Uploading…" : "Upload"}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={uploading || images.length >= 10}
                onChange={handleFiles}
              />
            </label>
          </div>

          <p className="text-xs text-muted-foreground">
            Uploaded directly to Cloudinary. JPEG, PNG or WebP up to 10 images.
          </p>
        </Card>
      </div>

      <Card className="space-y-4 p-5">
        <h2 className="font-semibold">Product information</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="product-specifications">Specifications</Label>
            <Textarea
              id="product-specifications"
              rows={4}
              value={specifications}
              onChange={(event) => setSpecifications(event.target.value)}
              placeholder={"Net weight: 1 kg\nOrigin: ..."}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-benefits">Benefits</Label>
            <Textarea
              id="product-benefits"
              rows={4}
              value={benefits}
              onChange={(event) => setBenefits(event.target.value)}
              placeholder="Rich in vitamins, fresh and healthy..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-instructions">Instructions</Label>
            <Textarea
              id="product-instructions"
              rows={4}
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              placeholder="Storage and usage instructions..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-details">Details</Label>
            <Textarea
              id="product-details"
              rows={4}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Additional product details..."
            />
          </div>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Variants & stock</h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addVariant}
          >
            <Plus />
            Add variant
          </Button>
        </div>

        <div className="space-y-3">
          {variants.map((variant, index) => (
            <div
              key={variant.id ?? index}
              className="grid gap-2 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_0.7fr_0.7fr_0.7fr_auto]"
            >
              <Input
                aria-label="Variant label"
                placeholder="500 g"
                value={variant.label}
                onChange={(event) =>
                  updateVariant(index, "label", event.target.value)
                }
              />
              <select
                aria-label="Unit"
                value={variant.unit}
                onChange={(event) =>
                  updateVariant(
                    index,
                    "unit",
                    event.target.value as ProductUnit,
                  )
                }
                className="h-9 rounded-md border border-input bg-transparent px-2 text-sm"
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              <Input
                aria-label="Price"
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Price"
                value={variant.price}
                onChange={(event) =>
                  updateVariant(index, "price", event.target.value)
                }
              />
              <Input
                aria-label="MRP"
                type="number"
                min="0"
                step="0.01"
                placeholder="MRP"
                value={variant.mrp}
                onChange={(event) =>
                  updateVariant(index, "mrp", event.target.value)
                }
              />
              <Input
                aria-label="Stock"
                type="number"
                min="0"
                placeholder="Stock"
                value={variant.stock}
                onChange={(event) =>
                  updateVariant(index, "stock", event.target.value)
                }
              />
              <div className="flex items-center justify-between gap-2 lg:justify-end">
                <label className="flex items-center gap-1 text-xs">
                  <input
                    type="radio"
                    name="default-variant"
                    checked={variant.isDefault}
                    onChange={() => markDefault(index)}
                  />
                  Default
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  disabled={variants.length <= 1}
                  onClick={() => removeVariant(index)}
                  aria-label="Remove variant"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : product ? "Save changes" : "Submit product"}
        </Button>
        <Button asChild type="button" variant="ghost">
          <Link href="/seller/products">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
