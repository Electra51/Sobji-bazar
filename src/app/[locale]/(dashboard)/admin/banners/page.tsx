'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api, uploadFile } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Banner, BannerType } from '@/types/api'

const sampleImages = [
  '/images/shop1.jpg',
  '/images/shop.jpg',
  '/images/6029674.jpg',
  '/images/contact2.jpg',
  '/images/contact.jpg',
]

const themes = [
  { value: 'dark', labelKey: 'dark' },
  { value: 'light', labelKey: 'light' },
  { value: 'blue', labelKey: 'blue' },
  { value: 'pink', labelKey: 'pink' },
  { value: 'green', labelKey: 'green' },
]

interface BannerFormState {
  type: BannerType
  theme: 'dark' | 'light' | 'blue' | 'pink' | 'green'
  badge: string
  badgeBn: string
  title: string
  titleBn: string
  subtitle: string
  subtitleBn: string
  description: string
  descriptionBn: string
  image: string
  images: string[]
  href: string
  ctaLabel: string
  ctaLabelBn: string
  priceLabel: string
  price: string
  discountText: string
  discountTextBn: string
  sortOrder: string
  isActive: boolean
}

const emptyForm: BannerFormState = {
  type: 'HERO_SLIDE',
  theme: 'dark',
  badge: '',
  badgeBn: '',
  title: '',
  titleBn: '',
  subtitle: '',
  subtitleBn: '',
  description: '',
  descriptionBn: '',
  image: '',
  images: [],
  href: '/shop',
  ctaLabel: 'Shop Now',
  ctaLabelBn: '',
  priceLabel: '',
  price: '',
  discountText: '',
  discountTextBn: '',
  sortOrder: '0',
  isActive: true,
}

const toFormState = (banner: Banner): BannerFormState => ({
  type: banner.type,
  theme: (banner.theme as BannerFormState['theme']) ?? 'light',
  badge: banner.badge ?? '',
  badgeBn: banner.badgeBn ?? '',
  title: banner.title,
  titleBn: banner.titleBn ?? '',
  subtitle: banner.subtitle ?? '',
  subtitleBn: banner.subtitleBn ?? '',
  description: banner.description ?? '',
  descriptionBn: banner.descriptionBn ?? '',
  image: banner.image,
  images: banner.images ?? [],
  href: banner.href,
  ctaLabel: banner.ctaLabel ?? 'Shop Now',
  ctaLabelBn: banner.ctaLabelBn ?? '',
  priceLabel: banner.priceLabel ?? '',
  price: banner.price != null ? String(banner.price) : '',
  discountText: banner.discountText ?? '',
  discountTextBn: banner.discountTextBn ?? '',
  sortOrder: String(banner.sortOrder ?? 0),
  isActive: banner.isActive,
})

export default function AdminBannersPage() {
  const t = useTranslations('adminContent')
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState<'ALL' | BannerType>('ALL')
  const [form, setForm] = useState<BannerFormState>(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      const data = await api.get<{ items: Banner[] }>(
        '/api/v1/banner/admin',
      )
      setBanners(data.items)
    } catch (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : t('banners.couldNotLoad'),
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    void load()
  }, [load])

  const updateField = <K extends keyof BannerFormState>(
    field: K,
    value: BannerFormState[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
    setError(null)
  }

  const startEdit = (banner: Banner) => {
    setForm(toFormState(banner))
    setEditingId(banner.id)
    setError(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError(t('banners.chooseImageFile'))
      return
    }

    setError(null)
    setUploading(true)

    try {
      const uploaded = await uploadFile<{ url: string; publicId: string }>(
        '/api/v1/banner/upload-image',
        file,
      )
      updateField('image', uploaded.url)
      toast.success(t('banners.imageUploaded'))
    } catch (uploadError) {
      setError(
        uploadError instanceof ApiError
          ? uploadError.message
          : t('banners.couldNotUploadImage'),
      )
    } finally {
      setUploading(false)
    }
  }

  const handleGalleryUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''

    const imageFiles = files.filter((file) => file.type.startsWith('image/'))

    if (imageFiles.length === 0) {
      setError(t('banners.chooseImageFiles'))
      return
    }

    setError(null)
    setUploadingGallery(true)

    try {
      const urls: string[] = []

      for (const file of imageFiles) {
        const uploaded = await uploadFile<{ url: string; publicId: string }>(
          '/api/v1/banner/upload-image',
          file,
        )
        urls.push(uploaded.url)
      }

      setForm((current) => ({
        ...current,
        images: [...current.images, ...urls].slice(0, 10),
      }))
      toast.success(
        t('banners.galleryUploaded', { count: urls.length }),
      )
    } catch (uploadError) {
      setError(
        uploadError instanceof ApiError
          ? uploadError.message
          : t('banners.couldNotUploadGallery'),
      )
    } finally {
      setUploadingGallery(false)
    }
  }

  const saveBanner = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!form.title.trim()) {
      setError(t('banners.titleRequired'))
      return
    }

    if (!form.image.trim()) {
      setError(t('banners.imageRequired'))
      return
    }

    const priceValue = form.price.trim()

    if (priceValue && (!Number.isFinite(Number(priceValue)) || Number(priceValue) <= 0)) {
      setError(t('banners.pricePositive'))
      return
    }

    const basePayload: Record<string, unknown> = {
      type: form.type,
      theme: form.theme,
      title: form.title.trim(),
      image: form.image.trim(),
      images: form.images,
      href: form.href.trim() || '/shop',
      ctaLabel: form.ctaLabel.trim() || 'Shop Now',
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    }

    if (editingId) {
      Object.assign(basePayload, {
        badge: form.badge.trim() || null,
        badgeBn: form.badgeBn.trim() || null,
        titleBn: form.titleBn.trim() || null,
        subtitle: form.subtitle.trim() || null,
        subtitleBn: form.subtitleBn.trim() || null,
        description: form.description.trim() || null,
        descriptionBn: form.descriptionBn.trim() || null,
        ctaLabelBn: form.ctaLabelBn.trim() || null,
        priceLabel: form.priceLabel.trim() || null,
        price: priceValue ? Number(priceValue) : null,
        discountText: form.discountText.trim() || null,
        discountTextBn: form.discountTextBn.trim() || null,
      })
    } else {
      if (form.badge.trim()) basePayload.badge = form.badge.trim()
      if (form.subtitle.trim()) basePayload.subtitle = form.subtitle.trim()
      if (form.description.trim()) {
        basePayload.description = form.description.trim()
      }
      if (form.priceLabel.trim()) {
        basePayload.priceLabel = form.priceLabel.trim()
      }
      if (priceValue) basePayload.price = Number(priceValue)
      if (form.discountText.trim()) {
        basePayload.discountText = form.discountText.trim()
      }
      if (form.badgeBn.trim()) basePayload.badgeBn = form.badgeBn.trim()
      if (form.titleBn.trim()) basePayload.titleBn = form.titleBn.trim()
      if (form.subtitleBn.trim()) basePayload.subtitleBn = form.subtitleBn.trim()
      if (form.descriptionBn.trim()) {
        basePayload.descriptionBn = form.descriptionBn.trim()
      }
      if (form.ctaLabelBn.trim()) basePayload.ctaLabelBn = form.ctaLabelBn.trim()
      if (form.discountTextBn.trim()) {
        basePayload.discountTextBn = form.discountTextBn.trim()
      }
    }

    setSubmitting(true)

    try {
      if (editingId) {
        await api.patch(`/api/v1/banner/${editingId}`, basePayload)
        toast.success(t('banners.updated'))
      } else {
        await api.post('/api/v1/banner', basePayload)
        toast.success(t('banners.created'))
      }

      resetForm()
      await load()
    } catch (saveError) {
      setError(
        saveError instanceof ApiError
          ? saveError.message
          : t('banners.couldNotSave'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const toggleActive = async (banner: Banner) => {
    setPendingId(banner.id)

    try {
      await api.patch(`/api/v1/banner/${banner.id}`, {
        isActive: !banner.isActive,
      })
      toast.success(
        banner.isActive
          ? t('banners.deactivated')
          : t('banners.activated'),
      )
      await load()
    } catch (toggleError) {
      toast.error(
        toggleError instanceof ApiError
          ? toggleError.message
          : t('banners.couldNotUpdate'),
      )
    } finally {
      setPendingId(null)
    }
  }

  const deleteBanner = async (banner: Banner) => {
    if (
      !window.confirm(
        t('banners.deleteConfirm', { title: banner.title }),
      )
    ) {
      return
    }

    setPendingId(banner.id)

    try {
      await api.delete(`/api/v1/banner/${banner.id}`)
      toast.success(t('banners.deleted'))
      if (editingId === banner.id) resetForm()
      await load()
    } catch (deleteError) {
      toast.error(
        deleteError instanceof ApiError
          ? deleteError.message
          : t('banners.couldNotDelete'),
      )
    } finally {
      setPendingId(null)
    }
  }

  const visibleBanners =
    typeFilter === 'ALL'
      ? banners
      : banners.filter((banner) => banner.type === typeFilter)

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('banners.pageTitle')}
        description={t('banners.pageDescription')}
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ImagePlus className="size-5 text-primary" />
            <h2 className="font-semibold">
              {editingId ? t('banners.editBanner') : t('banners.createBanner')}
            </h2>
          </div>
          {editingId ? (
            <Button type="button" size="sm" variant="ghost" onClick={resetForm}>
              <X className="size-4" />
              {t('banners.cancelEdit')}
            </Button>
          ) : null}
        </div>

        <form onSubmit={saveBanner} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="banner-type">{t('banners.typeLabel')}</Label>
              <select
                id="banner-type"
                value={form.type}
                onChange={(event) => {
                  const nextType = event.target.value as BannerType
                  updateField('type', nextType)
                  if (nextType === 'HERO_SLIDE') {
                    updateField('theme', 'dark')
                  } else {
                    updateField('theme', 'light')
                  }
                }}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <option value="HERO_SLIDE">{t('banners.typeHero')}</option>
                <option value="PROMO_CARD">{t('banners.typePromo')}</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-theme">{t('banners.themeLabel')}</Label>
              <select
                id="banner-theme"
                value={form.theme}
                onChange={(event) =>
                  updateField(
                    'theme',
                    event.target.value as BannerFormState['theme'],
                  )
                }
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {themes.map((theme) => (
                  <option key={theme.value} value={theme.value}>
                    {t(`banners.themes.${theme.labelKey}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-order">{t('banners.sortOrder')}</Label>
              <Input
                id="banner-order"
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(event) =>
                  updateField('sortOrder', event.target.value)
                }
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) =>
                    updateField('isActive', event.target.checked)
                  }
                  className="size-4 cursor-pointer rounded border-input accent-foreground"
                />
                {t('banners.activeVisible')}
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="banner-title">{t('banners.title')}</Label>
              <Input
                id="banner-title"
                required
                value={form.title}
                onChange={(event) => updateField('title', event.target.value)}
                placeholder={t('banners.titlePlaceholder')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-title-bn">
                {t('banners.titleBn')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-title-bn"
                value={form.titleBn}
                onChange={(event) => updateField('titleBn', event.target.value)}
                placeholder="খামারের তাজা বাজার"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-subtitle-bn">
                {t('banners.subtitleBn')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-subtitle-bn"
                value={form.subtitleBn}
                onChange={(event) =>
                  updateField('subtitleBn', event.target.value)
                }
                placeholder="প্রতিদিন হাতে বাছাই"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-description-bn">
                {t('banners.descriptionBn')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-description-bn"
                value={form.descriptionBn}
                onChange={(event) =>
                  updateField('descriptionBn', event.target.value)
                }
                placeholder="১০০% অর্গানিক ও তাজা"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-cta-bn">
                {t('banners.ctaLabelBn')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-cta-bn"
                value={form.ctaLabelBn}
                onChange={(event) =>
                  updateField('ctaLabelBn', event.target.value)
                }
                placeholder="এখনই কিনুন"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-subtitle">
                {t('banners.subtitle')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-subtitle"
                value={form.subtitle}
                onChange={(event) =>
                  updateField('subtitle', event.target.value)
                }
                placeholder={t('banners.subtitlePlaceholder')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-badge">
                {t('banners.badge')}{' '}
                <span className="text-muted-foreground">
                  {t('banners.badgeHint')}
                </span>
              </Label>
              <Input
                id="banner-badge"
                value={form.badge}
                onChange={(event) => updateField('badge', event.target.value)}
                placeholder={t('banners.badgePlaceholder')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-description">
                {t('banners.eyebrow')}{' '}
                <span className="text-muted-foreground">
                  {t('banners.promoCardHint')}
                </span>
              </Label>
              <Input
                id="banner-description"
                value={form.description}
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                placeholder={t('banners.descriptionPlaceholder')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-href">{t('banners.link')}</Label>
              <Input
                id="banner-href"
                value={form.href}
                onChange={(event) => updateField('href', event.target.value)}
                placeholder="/shop"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-cta">{t('banners.ctaLabel')}</Label>
              <Input
                id="banner-cta"
                value={form.ctaLabel}
                onChange={(event) =>
                  updateField('ctaLabel', event.target.value)
                }
                placeholder={t('banners.ctaPlaceholder')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-price-label">
                {t('banners.priceLabel')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-price-label"
                value={form.priceLabel}
                onChange={(event) =>
                  updateField('priceLabel', event.target.value)
                }
                placeholder={t('banners.priceLabelPlaceholder')}
              />
              <p className="text-xs text-muted-foreground">
                {t('banners.priceLabelHint')}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-price">
                {t('banners.price')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) => updateField('price', event.target.value)}
                placeholder="45"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="banner-discount">
                {t('banners.discountText')}{' '}
                <span className="text-muted-foreground">
                  {t('common.optional')}
                </span>
              </Label>
              <Input
                id="banner-discount"
                value={form.discountText}
                onChange={(event) =>
                  updateField('discountText', event.target.value)
                }
                placeholder={t('banners.discountPlaceholder')}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t('banners.bannerImage')}</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleImageUpload(event)}
            />
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex h-24 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                {form.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.image}
                    alt={t('banners.previewAlt')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-6 text-muted-foreground" />
                )}
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Upload className="size-4" />
                    )}
                    {uploading
                      ? t('banners.uploading')
                      : t('banners.uploadImage')}
                  </Button>
                  {form.image ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={uploading}
                      onClick={() => updateField('image', '')}
                    >
                      <X className="size-4" />
                      {t('banners.remove')}
                    </Button>
                  ) : null}
                </div>

                <div>
                  <p className="text-xs text-muted-foreground">
                    {t('banners.orPickSample')}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {sampleImages.map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => updateField('image', src)}
                        aria-label={t('banners.useSampleAria', { src })}
                        className={cn(
                          'h-12 w-16 overflow-hidden rounded-md border-2 transition-colors',
                          form.image === src
                            ? 'border-primary'
                            : 'border-transparent hover:border-primary/40',
                        )}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
            <div>
              <Label>{t('banners.galleryLabel')}</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('banners.galleryHint')}
              </p>
            </div>

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(event) => void handleGalleryUpload(event)}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={uploadingGallery}
                onClick={() => galleryInputRef.current?.click()}
              >
                {uploadingGallery ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Upload className="size-4" />
                )}
                {uploadingGallery
                  ? t('banners.uploading')
                  : t('banners.uploadMultiple')}
              </Button>
              {form.images.length > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={uploadingGallery}
                  onClick={() => updateField('images', [])}
                >
                  <X className="size-4" />
                  {t('banners.clearGallery')}
                </Button>
              ) : null}
            </div>

            {form.images.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {form.images.map((src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="relative h-16 w-24 overflow-hidden rounded-md border bg-background"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={t('banners.galleryImageAlt', {
                        index: index + 1,
                      })}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          'images',
                          form.images.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                      aria-label={t('banners.removeGalleryAria', {
                        index: index + 1,
                      })}
                      className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            <div>
              <p className="text-xs text-muted-foreground">
                {t('banners.addSampleToGallery')}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {sampleImages.map((src) => {
                  const alreadyAdded = form.images.includes(src)
                  return (
                    <button
                      key={src}
                      type="button"
                      disabled={alreadyAdded || form.images.length >= 10}
                      onClick={() =>
                        updateField('images', [...form.images, src])
                      }
                      aria-label={t('banners.addSampleAria', { src })}
                      className={cn(
                        'h-12 w-16 overflow-hidden rounded-md border-2 transition-opacity',
                        alreadyAdded
                          ? 'border-primary opacity-40'
                          : 'border-transparent hover:border-primary/40',
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {error ? (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={submitting || uploading}>
              {submitting
                ? t('banners.saving')
                : editingId
                  ? t('banners.saveChanges')
                  : t('banners.createBanner')}
            </Button>
            {editingId ? (
              <Button type="button" variant="outline" onClick={resetForm}>
                {t('banners.cancel')}
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label={t('banners.filterAria')}
      >
        {(
          [
            { value: 'ALL', label: t('banners.allBanners') },
            { value: 'HERO_SLIDE', label: t('banners.heroSlides') },
            { value: 'PROMO_CARD', label: t('banners.promoCards') },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={typeFilter === tab.value}
            onClick={() => setTypeFilter(tab.value)}
            className={cn(
              'rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
              typeFilter === tab.value
                ? 'bg-primary text-primary-foreground'
                : 'border bg-white text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-xl bg-muted" />
      ) : visibleBanners.length === 0 ? (
        <EmptyState
          title={t('banners.noBanners')}
          description={t('banners.noBannersDesc')}
        />
      ) : (
        <div className="space-y-3">
          {visibleBanners.map((banner) => (
            <Card
              key={banner.id}
              className={cn(
                'p-4',
                !banner.isActive && 'bg-muted/40 opacity-80',
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={banner.image}
                      alt={banner.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{banner.title}</p>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                        {banner.type === 'HERO_SLIDE'
                          ? t('banners.heroSlide')
                          : t('banners.promoCard')}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                        {t(`banners.themes.${banner.theme}`)}
                      </span>
                      {!banner.isActive ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          {t('banners.inactive')}
                        </span>
                      ) : null}
                    </div>
                    {banner.subtitle || banner.description ? (
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {[banner.description, banner.subtitle]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t('banners.metaLink')} {banner.href} ·{' '}
                      {t('banners.metaCta')} {banner.ctaLabel} ·{' '}
                      {t('banners.metaOrder')} {banner.sortOrder}
                      {banner.priceLabel
                        ? ` · ${banner.priceLabel} ${
                            banner.price != null
                              ? `৳${banner.price}`
                              : t('banners.lowestPrice')
                          }`
                        : ''}
                      {banner.discountText
                        ? ` · ${banner.discountText}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pendingId === banner.id}
                    onClick={() => void toggleActive(banner)}
                  >
                    {banner.isActive ? (
                      <>
                        <EyeOff className="size-4" />
                        {t('banners.deactivate')}
                      </>
                    ) : (
                      <>
                        <Eye className="size-4" />
                        {t('banners.activate')}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(banner)}
                  >
                    <Pencil className="size-4" />
                    {t('banners.edit')}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    disabled={pendingId === banner.id}
                    onClick={() => void deleteBanner(banner)}
                  >
                    <Trash2 className="size-4" />
                    {t('banners.delete')}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
