"use client";

import {
  ChevronRight,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  Store,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import AuthButtons from "@/components/auth/AuthButtons";
import CartButton from "@/components/cart/CartButton";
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
import type { Category } from "@/types/api";

export default function Header() {
  const pathname = usePathname();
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
    category.name.toLowerCase().includes(categoryQuery.trim().toLowerCase()),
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
                  <span className="text-sm font-semibold">All</span>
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
                      alt="Pachmisheli logo"
                      className="h-9 w-9 shrink-0 object-contain"
                    />
                    <span className="flex flex-col leading-tight">
                      <span className="text-base font-extrabold tracking-tight text-[#1d3308]">
                        Pachmisheli
                      </span>
                      <span className="text-[10px] font-medium text-muted-foreground">
                        All fresh groceries, in one basket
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
                      placeholder="Search categories…"
                      aria-label="Search categories"
                      className="h-9 border-transparent bg-muted/60 pl-9 text-sm focus-visible:border-ring focus-visible:bg-background"
                    />
                  </div>
                </div>

                <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4">
                  <nav
                    className="flex flex-col gap-0.5"
                    aria-label="Quick links"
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
                        All Products
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </nav>

                  <div className="my-3 border-t" />

                  <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Shop by Category
                  </p>

                  <nav
                    className="flex flex-col gap-0.5"
                    aria-label="Product categories"
                  >
                    {filteredCategories.map((category) => {
                      const href = `/category/${category.slug}`;
                      const active = pathname === href;

                      return (
                        <Link
                          key={category.id}
                          href={href}
                          onClick={() => setIsDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`group flex items-center gap-3 rounded-lg px-3 py-2 transition-colors ${
                            active
                              ? "bg-primary/10 text-primary"
                              : "hover:bg-primary/5"
                          }`}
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
                                {category.name.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </span>
                          <span
                            className={`min-w-0 flex-1 truncate text-sm ${
                              active
                                ? "font-semibold text-primary"
                                : "font-medium text-foreground"
                            }`}
                          >
                            {category.name}
                          </span>
                          {category.quantity != null ? (
                            <span className="text-xs tabular-nums text-muted-foreground">
                              {category.quantity}
                            </span>
                          ) : null}
                          <ChevronRight
                            className={`size-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                              active
                                ? "text-primary"
                                : "text-muted-foreground/60"
                            }`}
                          />
                        </Link>
                      );
                    })}

                    {categories.length === 0 ? (
                      <p className="px-3 py-4 text-center text-sm text-muted-foreground">
                        Categories will appear here shortly.
                      </p>
                    ) : filteredCategories.length === 0 ? (
                      <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                        No categories found for &ldquo;{categoryQuery.trim()}
                        &rdquo;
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
                      Become a Seller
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
                placeholder="Search for products, categories…"
                aria-label="Search products"
                className="h-10 rounded-lg border-input bg-muted/40 pr-11 pl-3.5 focus-visible:bg-background"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Search className="size-4" />
              </button>
            </form>
          </div>

          {/* Logo on the left */}
          <Link
            href="/"
            aria-label="Pachmisheli — All fresh groceries, in one basket"
            className="order-1 flex shrink-0 items-center gap-2.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt="Pachmisheli logo"
              className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-[#1d3308] sm:text-xl">
                Pachmisheli
              </span>
              <span className="hidden text-[10px] font-medium text-muted-foreground sm:block">
                All fresh groceries, in one basket
              </span>
            </span>
          </Link>

          {/* Right actions */}
          <div className="order-1 ml-auto flex items-center gap-1 sm:gap-2 lg:order-3">
            <Button
              asChild
              variant="ghost"
              size="icon"
              aria-label="Wishlist"
              className="hidden sm:inline-flex"
            >
              <Link href="/wishlist">
                <Heart />
              </Link>
            </Button>
            <CartButton />
            <AuthButtons />
          </div>
        </div>
      </div>
    </div>
  );
}
