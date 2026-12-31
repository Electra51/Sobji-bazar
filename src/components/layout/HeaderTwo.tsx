"use client";

import { BadgePercent, EllipsisVertical, PhoneCall } from "lucide-react";
import { Link } from '@/i18n/navigation'
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", labelKey: "common.home" },
  { href: "/shop", labelKey: "common.shop" },
  { href: "/about", labelKey: "common.about" },
];

export default function HeaderTwo() {
  const t = useTranslations();
  const pathname = usePathname();
  const { user } = useAuth();

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="sticky top-0 z-40 border-b border-black/5 bg-primary text-primary-foreground shadow-sm">
      <div className="mx-auto flex w-full max-w-360 items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1" aria-label={t('common.mainNavigation')}>
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Button
                key={link.href}
                asChild
                variant="ghost"
                className={cn(
                  "rounded-full px-3 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground sm:px-3.5",
                  active && "bg-white/15 font-semibold",
                )}
              >
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                >
                  {t(link.labelKey)}
                </Link>
              </Button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:gap-3">
          <Link
            href="/weekly-discount"
            className="hidden items-center gap-1.5 rounded-full  px-3 py-1.5 text-sm font-normal transition-colors hover:underline hover:font-medium lg:flex"
          >
            <BadgePercent className="size-4" />
            <span>{t('common.weeklyDiscount')}</span>
          </Link>

          <span className="hidden h-5 w-px bg-white/20 lg:block" />

          <a
            href="tel:+9888256666"
            className="hidden items-center gap-2 rounded-sm bg-red-600 px-3 py-2 text-white shadow-sm transition-colors hover:bg-red-700 lg:flex"
          >
            <span className="flex size-7 items-center justify-center rounded-full bg-white/25">
              <PhoneCall className="size-3.5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] leading-none text-white/80">
                {t('nav.hotlineLabel')}
              </span>
              <span className="mt-0.5 block text-xs font-semibold leading-none">
                +9888-256-666
              </span>
            </span>
          </a>

          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('common.openMenu')}
                  className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
                >
                  <EllipsisVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {!user ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/become-seller" className="w-full">
                        {t('common.becomeSeller')}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link
                    href="/weekly-discount"
                    className="flex w-full items-center gap-2"
                  >
                    <BadgePercent className="size-4" />
                    {t('common.weeklyDiscount')}
                  </Link>
                </DropdownMenuItem>
                <a
                  href="tel:+9888256666"
                  className="mx-2 my-1 flex items-center gap-2 rounded-md bg-red-600 px-2.5 py-1.5 text-white"
                >
                  <PhoneCall className="size-4" />
                  <span className="leading-tight">
                    <span className="block text-[10px] leading-none text-white/80">
                      {t('nav.hotlineLabel')}
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold leading-none">
                      +9888-256-666
                    </span>
                  </span>
                </a>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
