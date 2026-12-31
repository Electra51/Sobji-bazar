"use client";

import {
  ChevronRight,
  LayoutGrid,
  Menu,
  Search,
  Store,
} from "lucide-react";
import { Link } from '@/i18n/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { type FormEvent, useEffect, useState } from "react";

import AuthButtons from "@/components/auth/AuthButtons";
import CartButton from "@/components/cart/CartButton";
import LanguageSwitcher from "@/components/layout/LanguageSwitcher";
import WishlistHeaderButton from "@/components/wishlist/WishlistHeaderButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { api } from "@/lib/api";
import { categoryShopHref } from "@/lib/links";
import type { Category } from "@/types/api";
import { localize } from '@/lib/content'

export default function Header() {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;

    api
      .get<Category[]>("/api/v1/category")
      .then((data) => {
        if (active) {
          setCategories(data);
        }
      })
      .catch(() => {
        if (active) {
          setCategories([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = categories.filter((category) =>
    (category.name.toLowerCase().includes(categoryQuery.trim().toLowerCase()) || (category.nameBn ?? "").toLowerCase().includes(categoryQuery.trim().toLowerCase())),
  );

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  };

  return (
    <div className="border-b bg-background">
      <div className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-wrap items-center gap-3 py-3 lg:flex-nowrap">
          {/* All + search — mobile second row, desktop centered */}
          <div className="order-2 flex w-full min-w-0 items-center gap-2 lg:absolute lg:top-1/2 lg:left-1/2 lg:order-2 lg:w-105 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:justify-center">
            <Sheet
              open={isDrawerOpen}
              onOpenChange={(open) => {
                setIsDrawerOpen(open);
                if (!open) setCategoryQuery("");
              }}
            >
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 gap-1.5 rounded-lg px-3.5"
                >
                  <Menu className="size-4" />
                  <span className="text-sm font-semibold">{t('common.all')}</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[85vw] max-w-sm gap-0 p-0 sm:max-w-sm"
              >
                <SheetHeader className="border-b px-4 py-4 pr-12">
                  <SheetTitle className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/logo.svg"
                      alt={t('common.brand') + ' logo'}
                      className="h-9 w-9 shrink-0 object-contain"
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="text-base font-extrabold tracking-tight text-[#1d3308]">
                        {t('common.brand')}
                      </span>
                      <span className="text-[10px] font-medium text-muted-foreground">
                        {t('common.tagline')}
                      </span>
                    </span>
                  </SheetTitle>
                </SheetHeader>

                <div className="px-4 pt-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      type="search"
                      value={categoryQuery}
                      onChange={(event) => setCategoryQuery(event.target.value)}
                      placeholder={t('nav.searchCategories')}
                      aria-label={t('nav.searchCategories')}
                      className="h-9 border-transparent bg-muted/60 pl-9 text-sm focus-visible:border-ring focus-visible:bg-background"
                    />
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
                  <nav
                    className="flex flex-col gap-0.5"
                    aria-label={t('nav.quickLinks')}
                  >
                    <Link
                      href="/shop"
                      onClick={() => setIsDrawerOpen(false)}
                      className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-primary/5"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <LayoutGrid className="size-4" />
                      </span>
                      <span className="flex-1 text-sm font-medium text-foreground">
                        {t('nav.allProducts')}
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </nav>

                  <div className="my-3 border-t" />

                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {t('nav.shopByCategory')}
                  </p>

                  <nav
                    className="flex flex-col gap-0.5"
                    aria-label="Product categories"
                  >
                    {filteredCategories.map((category) => {
                      const href = categoryShopHref(category.slug);

                      return (
                        <Link
                          key={category.id}
                          href={href}
                          onClick={() => setIsDrawerOpen(false)}
                          className="group flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-primary/5"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                            {category.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={category.image}
                                alt=""
                                className="h-full w-full object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <span className="text-xs font-bold text-primary">
                                {localize(locale, category.name, category.nameBn).charAt(0).toUpperCase()}
                              </span>
                            )}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                            {localize(locale, category.name, category.nameBn)}
                          </span>
                          {category.quantity != null ? (
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {category.quantity}
                            </span>
                          ) : null}
                          <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      );
                    })}

                    {categories.length === 0 ? (
                      <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                        {t('nav.categoriesSoon')}
                      </p>
                    ) : filteredCategories.length === 0 ? (
                      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                        {t('nav.noCategories', { query: categoryQuery.trim() })}
                      </p>
                    ) : null}
                  </nav>
                </div>

                <div className="border-t bg-muted/30 px-4 py-3">
                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-start gap-2 bg-background"
                  >
                    <Link
                      href="/become-seller"
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      <Store className="size-4 text-primary" />
                      {t('common.becomeSeller')}
                      <ChevronRight className="ml-auto size-4 text-muted-foreground/60" />
                    </Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>

            <form
              role="search"
              onSubmit={submitSearch}
              className="relative min-w-0 flex-1 lg:max-w-sm"
            >
              <Input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('common.search')}
                className="h-10 rounded-lg border-input bg-muted/40 pr-11 pl-3.5 focus-visible:bg-background"
              />
              <button
                type="submit"
                aria-label={t('common.search')}
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Search className="size-4" />
              </button>
            </form>
          </div>

          {/* Logo on the left */}
          <Link
            href="/"
            aria-label={`${t('common.brand')} — ${t('common.tagline')}`}
            className="order-1 flex shrink-0 items-center gap-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt={t('common.brand') + ' logo'}
              className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-[#1d3308] sm:text-xl">
                {t('common.brand')}
              </span>
              <span className="hidden text-[10px] font-medium text-muted-foreground sm:block">
                {t('common.tagline')}
              </span>
            </span>
          </Link>

          {/* Right actions */}
          <div className="order-1 ml-auto flex items-center gap-1 sm:gap-2 lg:order-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <WishlistHeaderButton />
            <CartButton />
            <AuthButtons />
          </div>
        </div>
      </div>
    </div>
  );
}
