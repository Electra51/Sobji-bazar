"use client";

import { ImagePlus, X } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useRouter } from '@/i18n/navigation'
import { useLocale } from "next-intl";
import { localize } from "@/lib/content";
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
  const locale = useLocale();

  const [name, setName] = useState(product?.name ?? "");
  const [nameBn, setNameBn] = useState(product?.nameBn ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionBn, setDescriptionBn] = useState(
    product?.descriptionBn ?? "",
  );
  const [specifications, setSpecifications] = useState(
    product?.specifications ?? "",
  );
  const [benefits, setBenefits] = useState(product?.benefits ?? "");
  const [instructions, setInstructions] = useState(product?.instructions ?? "");
  const [details, setDetails] = useState(product?.details ?? "");
  const [brand, setBrand] = useState(product?.brand ?? "");
  const [lowStockThreshold, setLowStockThreshold] = useState(
    String(product?.lowStockThreshold ?? 5),
  );
  const [storageType, setStorageType] = useState(product?.storageType ?? "");
  const [storageTemperature, setStorageTemperature] = useState(
    product?.storageTemperature ?? "",
  );
  const [expiryDate, setExpiryDate] = useState(
    product?.expiryDate ? product.expiryDate.slice(0, 10) : "",
  );
  const [cutType, setCutType] = useState(product?.cutType ?? "");
  const [sourceFarm, setSourceFarm] = useState(product?.sourceFarm ?? "");
  const [packingDate, setPackingDate] = useState(
    product?.packingDate ? product.packingDate.slice(0, 10) : "",
  );
  const [shelfLife, setShelfLife] = useState(product?.shelfLife ?? "");
  const [dietaryType, setDietaryType] = useState(product?.dietaryType ?? "");
  const [isHalal, setIsHalal] = useState(product?.isHalal ?? false);
  const [ingredients, setIngredients] = useState(product?.ingredients ?? "");
  const [allergenInfo, setAllergenInfo] = useState(product?.allergenInfo ?? "");
  const [nutritionInfo, setNutritionInfo] = useState(
    product?.nutritionInfo ?? "",
  );
  const [volume, setVolume] = useState(product?.volume ?? "");
  const [sugarContent, setSugarContent] = useState(product?.sugarContent ?? "");
  const [fragrance, setFragrance] = useState(product?.fragrance ?? "");
  const [safetyWarning, setSafetyWarning] = useState(
    product?.safetyWarning ?? "",
  );
  const [returnPolicy, setReturnPolicy] = useState(product?.returnPolicy ?? "");
  const [categoryId, setCategoryId] = useState(product?.category.id ?? "");
  const [images, setImages] = useState<string[]>(
    product?.images.map((image) => image.url) ?? [],
  );
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const initialVariant =
    product?.variants.find((variant) => variant.isDefault) ??
    product?.variants[0];

  const [variant, setVariant] = useState<VariantRow>(
    initialVariant
      ? {
          id: initialVariant.id,
          label: initialVariant.label ?? "",
          unit: initialVariant.unit,
          price: String(initialVariant.price),
          mrp:
            initialVariant.mrp != null ? String(initialVariant.mrp) : "",
          stock: String(initialVariant.stock),
          isDefault: true,
        }
      : emptyVariant,
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedCategory = categories.find(
    (category) => category.id === categoryId,
  );
  const categoryText =
    `${selectedCategory?.name ?? ""} ${selectedCategory?.slug ?? ""}`.toLowerCase();
  const isMeatFish = /meat|fish/.test(categoryText);
  const isBeverage = /beverage|drink/.test(categoryText);
  const isCleaningPersonal =
    /clean|household|personal[- ]?care|hygiene/.test(categoryText);
  const isFoodCategory = Boolean(categoryId) && !isCleaningPersonal;
  const showStorage = isFoodCategory;
  const showIngredients = Boolean(categoryId);

  const updateVariantField = <K extends keyof VariantRow>(
    field: K,
    value: VariantRow[K],
  ) => {
    setVariant((current) => ({ ...current, [field]: value }));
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

    const variantLabel = variant.label.trim();

    if (!variantLabel) {
      setError(
        "Variant label / size is required (e.g., 500 g, 1 pc, 1 L).",
      );
      return;
    }

    const variantPrice = Number(variant.price);

    if (!Number.isFinite(variantPrice) || variantPrice <= 0) {
      setError("Price must be a valid number greater than zero.");
      return;
    }

    const mrpInput = variant.mrp.trim();
    const variantMrp =
      mrpInput && Number(mrpInput) > 0 ? Number(mrpInput) : undefined;

    if (variantMrp !== undefined) {
      if (!Number.isFinite(variantMrp)) {
        setError("MRP must be a valid number.");
        return;
      }

      if (variantMrp < variantPrice) {
        setError("MRP must be greater than or equal to the selling price.");
        return;
      }
    }

    const variantStockInput = variant.stock.trim();
    const variantStock = variantStockInput ? Number(variantStockInput) : 0;

    if (!Number.isInteger(variantStock) || variantStock < 0) {
      setError("Stock must be a whole number (0 or greater).");
      return;
    }

    const parsedVariants = [
      {
        ...(variant.id ? { id: variant.id } : {}),
        label: variantLabel,
        unit: variant.unit,
        price: variantPrice,
        ...(variantMrp !== undefined ? { mrp: variantMrp } : {}),
        stock: variantStock,
        isDefault: true,
      },
    ];

    const threshold = lowStockThreshold.trim()
      ? Number(lowStockThreshold)
      : 5;

    if (!Number.isInteger(threshold) || threshold < 0) {
      setError("Low-stock threshold must be a whole number (0 or greater).");
      return;
    }

    const textOrNull = (value: string) => value.trim() || null;

    const payload: Record<string, unknown> = {
      name: name.trim(),
      nameBn: nameBn.trim() || undefined,
      description: description.trim() || undefined,
      descriptionBn: descriptionBn.trim() || undefined,
      specifications: specifications.trim() || undefined,
      benefits: benefits.trim() || undefined,
      instructions: instructions.trim() || undefined,
      details: details.trim() || undefined,
      brand: textOrNull(brand),
      lowStockThreshold: threshold,
      storageType: storageType || null,
      storageTemperature: textOrNull(storageTemperature),
      expiryDate: expiryDate ? new Date(expiryDate).toISOString() : null,
      cutType: textOrNull(cutType),
      sourceFarm: textOrNull(sourceFarm),
      packingDate: packingDate ? new Date(packingDate).toISOString() : null,
      shelfLife: textOrNull(shelfLife),
      dietaryType: dietaryType || null,
      isHalal,
      ingredients: textOrNull(ingredients),
      allergenInfo: textOrNull(allergenInfo),
      nutritionInfo: textOrNull(nutritionInfo),
      volume: textOrNull(volume),
      sugarContent: textOrNull(sugarContent),
      fragrance: textOrNull(fragrance),
      safetyWarning: textOrNull(safetyWarning),
      returnPolicy: textOrNull(returnPolicy),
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
        toast.success("Product updated successfully.");
      } else {
        await api.post<Product>("/api/v1/product", payload);
        toast.success("Product published successfully.");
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

          <div className="space-y-2">
            <Label htmlFor="product-name-bn">
              পণ্যের নাম (বাংলা){' '}
              <span className="text-muted-foreground">(ঐচ্ছিক)</span>
            </Label>
            <Input
              id="product-name-bn"
              value={nameBn}
              onChange={(event) => setNameBn(event.target.value)}
              placeholder="যেমন: তাজা টমেটো"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-description-bn">
              বিবরণ (বাংলা){' '}
              <span className="text-muted-foreground">(ঐচ্ছিক)</span>
            </Label>
            <Textarea
              id="product-description-bn"
              rows={3}
              value={descriptionBn}
              onChange={(event) => setDescriptionBn(event.target.value)}
              placeholder="পণ্যের বাংলা বিবরণ লিখুন..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-brand">
              Brand{" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="product-brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              placeholder="e.g., Fresh Bazar, Kazi Farms, SeaGold"
            />
            <p className="text-xs text-muted-foreground">
              খালি রাখলে product page-এ শুধু sold by store name দেখাবে।
            </p>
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
                    {localize(locale, category.name, category.nameBn)}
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
        <div>
          <h2 className="font-semibold">Category details</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Fields change according to the selected category. These details
            appear on the product page as specifications, badges and tabs.
          </p>
        </div>

        {!categoryId ? (
          <p className="rounded-md border border-dashed px-4 py-3 text-sm text-muted-foreground">
            Select a category to see category-specific fields.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {showStorage ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="product-storage-type">Storage / delivery type</Label>
                  <select
                    id="product-storage-type"
                    value={storageType}
                    onChange={(event) => setStorageType(event.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Not specified</option>
                    <option value="AMBIENT">Ambient (room temperature)</option>
                    <option value="CHILLED">Chilled (keep refrigerated)</option>
                    <option value="FROZEN">Frozen (keep frozen)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-storage-temp">
                    Storage temperature{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-storage-temp"
                    value={storageTemperature}
                    onChange={(event) =>
                      setStorageTemperature(event.target.value)
                    }
                    placeholder="e.g., Below -18°C / 0–4°C"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-expiry">
                    Expiry / best before{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-expiry"
                    type="date"
                    value={expiryDate}
                    onChange={(event) => setExpiryDate(event.target.value)}
                  />
                </div>
              </>
            ) : null}

            {isMeatFish ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="product-cut-type">
                    Cut type{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-cut-type"
                    value={cutType}
                    onChange={(event) => setCutType(event.target.value)}
                    placeholder="e.g., Breast, Leg, Boneless, Curry cut, Kheema"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-source-farm">
                    Source / farm{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-source-farm"
                    value={sourceFarm}
                    onChange={(event) => setSourceFarm(event.target.value)}
                    placeholder="e.g., Savar Farm, Local Farm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-packing-date">
                    Slaughter / packing date{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-packing-date"
                    type="date"
                    value={packingDate}
                    onChange={(event) => setPackingDate(event.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-shelf-life">
                    Shelf life{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-shelf-life"
                    value={shelfLife}
                    onChange={(event) => setShelfLife(event.target.value)}
                    placeholder="e.g., Best within 2 days if refrigerated"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-dietary">Food type</Label>
                  <select
                    id="product-dietary"
                    value={dietaryType}
                    onChange={(event) => setDietaryType(event.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Not specified</option>
                    <option value="NON_VEG">Non-Veg</option>
                    <option value="EGG">Egg</option>
                    <option value="VEG">Veg</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 self-end pb-2 text-sm">
                  <input
                    type="checkbox"
                    checked={isHalal}
                    onChange={(event) => setIsHalal(event.target.checked)}
                    className="size-4 accent-primary"
                  />
                  Halal product
                </label>
              </>
            ) : null}

            {isBeverage ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="product-volume">
                    Volume{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-volume"
                    value={volume}
                    onChange={(event) => setVolume(event.target.value)}
                    placeholder="e.g., 500 ml, 1 L"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-sugar">
                    Sugar content{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-sugar"
                    value={sugarContent}
                    onChange={(event) => setSugarContent(event.target.value)}
                    placeholder="e.g., 8g per 100ml"
                  />
                </div>
              </>
            ) : null}

            {isCleaningPersonal ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="product-cleaning-volume">
                    Volume{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-cleaning-volume"
                    value={volume}
                    onChange={(event) => setVolume(event.target.value)}
                    placeholder="e.g., 500 ml, 1 kg"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-fragrance">
                    Fragrance{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="product-fragrance"
                    value={fragrance}
                    onChange={(event) => setFragrance(event.target.value)}
                    placeholder="e.g., Lemon, Lavender"
                  />
                </div>
              </>
            ) : null}

            {showIngredients ? (
              <>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="product-ingredients">
                    Ingredients{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Textarea
                    id="product-ingredients"
                    rows={3}
                    value={ingredients}
                    onChange={(event) => setIngredients(event.target.value)}
                    placeholder="e.g., Wheat flour, sugar, vegetable oil..."
                  />
                </div>

                {isFoodCategory ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="product-allergen">
                        Allergen info{" "}
                        <span className="text-muted-foreground">(optional)</span>
                      </Label>
                      <Input
                        id="product-allergen"
                        value={allergenInfo}
                        onChange={(event) =>
                          setAllergenInfo(event.target.value)
                        }
                        placeholder="e.g., Contains milk, nuts"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="product-nutrition">
                        Nutrition information{" "}
                        <span className="text-muted-foreground">(optional)</span>
                      </Label>
                      <Textarea
                        id="product-nutrition"
                        rows={3}
                        value={nutritionInfo}
                        onChange={(event) =>
                          setNutritionInfo(event.target.value)
                        }
                        placeholder={"Energy: 120 kcal\nProtein: 5 g\nFat: 2 g"}
                      />
                      <p className="text-xs text-muted-foreground">
                        প্রতি লাইনে "Label: Value" লিখলে product page-এ table
                        আকারে দেখাবে।
                      </p>
                    </div>
                  </>
                ) : null}

                {isCleaningPersonal ? (
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="product-safety">
                      Safety warning{" "}
                      <span className="text-muted-foreground">(optional)</span>
                    </Label>
                    <Textarea
                      id="product-safety"
                      rows={2}
                      value={safetyWarning}
                      onChange={(event) =>
                        setSafetyWarning(event.target.value)
                      }
                      placeholder="e.g., Keep out of reach of children. Avoid contact with eyes."
                    />
                  </div>
                ) : null}

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="product-return-policy">
                    Return policy{" "}
                    <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Textarea
                    id="product-return-policy"
                    rows={2}
                    value={returnPolicy}
                    onChange={(event) => setReturnPolicy(event.target.value)}
                    placeholder="e.g., Return within 24 hours for damaged or incorrect items."
                  />
                </div>
              </>
            ) : null}
          </div>
        )}
      </Card>

      <Card className="space-y-4 p-5">
        <div>
          <h2 className="font-semibold">Pricing &amp; stock</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            প্রতিটা product-এ একটাই default variant থাকবে — pack size/label,
            price ও stock দিন।
          </p>
        </div>

        {product && product.variants.length > 1 ? (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            এই product-এ আগে {product.variants.length}টা variant ছিল। Save করলে
            শুধু default variant-ই থাকবে, বাকিগুলো remove হবে।
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="variant-label">Variant label / Size</Label>
            <Input
              id="variant-label"
              required
              placeholder="500 g / 1 pc / 1 L"
              value={variant.label}
              onChange={(event) =>
                updateVariantField("label", event.target.value)
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="variant-unit">Unit</Label>
            <select
              id="variant-unit"
              value={variant.unit}
              onChange={(event) =>
                updateVariantField(
                  "unit",
                  event.target.value as ProductUnit,
                )
              }
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {units.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="variant-price">Price (৳)</Label>
            <Input
              id="variant-price"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="120"
              value={variant.price}
              onChange={(event) =>
                updateVariantField("price", event.target.value)
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="variant-mrp">
              MRP (৳){" "}
              <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="variant-mrp"
              type="number"
              min="0"
              step="0.01"
              placeholder="140"
              value={variant.mrp}
              onChange={(event) =>
                updateVariantField("mrp", event.target.value)
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="variant-stock">Stock</Label>
            <Input
              id="variant-stock"
              type="number"
              min="0"
              step="1"
              placeholder="25"
              value={variant.stock}
              onChange={(event) =>
                updateVariantField("stock", event.target.value)
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="low-stock-threshold">
              Low-stock alert threshold
            </Label>
            <Input
              id="low-stock-threshold"
              type="number"
              min="0"
              value={lowStockThreshold}
              onChange={(event) => setLowStockThreshold(event.target.value)}
            />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Stock এই threshold-এ বা নিচে নামলে product page-এ &ldquo;Only X
          left&rdquo; এবং seller products list-এ{" "}
          <span className="font-medium text-amber-700">Low stock</span> badge
          দেখাবে।
        </p>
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
