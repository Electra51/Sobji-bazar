"use client";

import {
  BadgePercent,
  EllipsisVertical,
  Menu,
  PhoneCall,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/about", label: "About" },
];

export default function HeaderTwo() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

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

  return (
    <div className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-sm">
      <div className="mx-auto flex w-full max-w-360 items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 lg:px-8">
        <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="gap-1 px-2 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
              aria-label="Open categories"
            >
              <Menu />
              <span className="text-sm font-semibold">All</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[280px] p-0">
            <SheetHeader className="border-b">
              <SheetTitle className="flex items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://i.ibb.co/GCBw69Z/Mask-group.png"
                  alt=""
                  className="h-10 w-10 object-contain"
                />
                <span className="italic">SOBJI BAZAR</span>
              </SheetTitle>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-4 pb-4">
              <h2 className="my-3 rounded-md bg-primary px-3 py-2 text-center text-sm font-semibold text-primary-foreground">
                All Category
              </h2>
              <nav className="flex flex-col gap-2">
                {categories.map((category) => (
                  <Button
                    key={category.id}
                    asChild
                    className="w-full justify-center"
                  >
                    <Link
                      href={`/category/${category.slug}`}
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      {category.name}
                    </Link>
                  </Button>
                ))}
                {categories.length === 0 && (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Categories will appear when the API is available.
                  </p>
                )}
              </nav>
            </div>
          </SheetContent>
        </Sheet>

        <div className="relative min-w-0 flex-1 sm:max-w-xs md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/70" />
          <Input
            type="search"
            placeholder="Search…"
            aria-label="Search"
            className="h-9 border-transparent bg-white/15 pl-9 text-white placeholder:text-white/70 focus-visible:border-white/50 focus-visible:ring-white/30"
          />
        </div>

        <div className="ml-auto hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Button
              key={link.href}
              asChild
              variant="ghost"
              className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}

          <div className="ml-2 hidden items-center gap-1.5 text-sm font-medium lg:flex">
            <BadgePercent className="size-5" />
            <span>Weekly Discount!</span>
          </div>

          <div className="ml-2 hidden items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-white lg:flex">
            <PhoneCall className="size-4" />
            <div className="leading-tight">
              <p className="text-[10px] leading-none text-white/80">
                Hotline Number
              </p>
              <p className="mt-0.5 text-xs font-semibold leading-none">
                +9888-256-666
              </p>
            </div>
          </div>
        </div>

        <div className="ml-auto md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open menu"
                className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
              >
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {navLinks.map((link) => (
                <DropdownMenuItem key={link.href} asChild>
                  <Link href={link.href} className="w-full">
                    {link.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/become-seller" className="w-full">
                  Become a Seller
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="flex items-center gap-2 px-2 py-1.5 text-sm font-medium">
                <BadgePercent className="size-4" />
                Weekly Discount!
              </div>
              <div className="mx-2 my-1 flex items-center gap-2 rounded-md bg-red-600 px-2.5 py-1.5 text-white">
                <PhoneCall className="size-4" />
                <div className="leading-tight">
                  <p className="text-[10px] leading-none text-white/80">
                    Hotline Number
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-none">
                    +9888-256-666
                  </p>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
