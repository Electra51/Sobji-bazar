import { Dancing_Script } from "next/font/google";

import { api, safeApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Banner, PublicBanners } from "@/types/api";
import HeroCarousel from "./HeroCarousel";
import PromoBannerCard from "./PromoBannerCard";

const script = Dancing_Script({
  subsets: ["latin"],
  weight: "700",
  display: "swap",
});

const fallbackBanners: PublicBanners = {
  heroSlides: [
    {
      id: "fallback-hero-1",
      type: "HERO_SLIDE",
      theme: "dark",
      badge: "Farm Fresh Daily",
      title: "Farm Fresh",
      subtitle: "Handpicked Every Day",
      image: "/images/shop1.jpg",
      href: "/shop",
      ctaLabel: "Shop Now",
      priceLabel: "Starting from",
      price: null,
      sortOrder: 0,
      isActive: true,
    },
    {
      id: "fallback-hero-2",
      type: "HERO_SLIDE",
      theme: "light",
      badge: "100% Farm Fresh Food",
      title: "Fresh Organic",
      subtitle: "Food For All",
      image: "/images/6029674.jpg",
      href: "/shop",
      ctaLabel: "Shop Now",
      priceLabel: "Starting from",
      price: null,
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "fallback-hero-3",
      type: "HERO_SLIDE",
      theme: "light",
      badge: "100% Organic & Fresh",
      title: "Healthy Living",
      subtitle: "Everything You Need",
      image: "/images/contact2.jpg",
      href: "/shop",
      ctaLabel: "Shop Now",
      priceLabel: "Starting from",
      price: null,
      sortOrder: 2,
      isActive: true,
    },
  ],
  promoCards: [
    {
      id: "fallback-promo-1",
      type: "PROMO_CARD",
      theme: "light",
      description: "100% Organic & Fresh",
      title: "Fresh Farm Vegetables",
      image: "/images/shop1.jpg",
      href: "/shop?category=fresh-vegetables",
      ctaLabel: "Shop Now",
      priceLabel: "From",
      price: null,
      sortOrder: 0,
      isActive: true,
    },
    {
      id: "fallback-promo-2",
      type: "PROMO_CARD",
      theme: "blue",
      title: "Daily Grocery",
      subtitle: "Everything You Need",
      image: "/images/shop.jpg",
      href: "/shop",
      ctaLabel: "Shop Now",
      sortOrder: 1,
      isActive: true,
    },
    {
      id: "fallback-promo-3",
      type: "PROMO_CARD",
      theme: "pink",
      title: "Seasonal Fruits",
      subtitle: "All Fresh & Organic",
      discountText: "15% OFF",
      image: "/images/contact2.jpg",
      href: "/shop?category=fresh-fruits",
      ctaLabel: "Shop Now",
      sortOrder: 2,
      isActive: true,
    },
  ],
};

export default async function Hero() {
  const [bannerData, priceData] = await Promise.all([
    safeApi(() => api.get<PublicBanners>("/api/v1/banner")),
    safeApi(() =>
      api.get<{ lowestPrice: number | null }>("/api/v1/product/lowest-price"),
    ),
  ]);

  const lowestPrice = priceData?.lowestPrice ?? null;
  const banners = bannerData ?? fallbackBanners;
  const heroSlides: Banner[] = banners.heroSlides;
  const promoCards: Banner[] = banners.promoCards;

  if (heroSlides.length === 0 && promoCards.length === 0) {
    return null;
  }

  const hasSide = promoCards.length > 0;
  const hasMain = heroSlides.length > 0;

  return (
    <section className="mx-auto w-full max-w-360 px-4 pt-4 lg:pt-8 sm:px-6 lg:px-8">
      <div
        className={cn(
          "grid gap-4",
          hasMain && hasSide && "xl:grid-cols-[1.55fr_1fr]",
        )}
      >
        {hasMain ? (
          <HeroCarousel
            slides={heroSlides}
            lowestPrice={lowestPrice}
            scriptClassName={script.className}
          />
        ) : null}

        {hasSide ? (
          <div className="grid gap-4">
            <PromoBannerCard
              banner={promoCards[0]}
              lowestPrice={lowestPrice}
              layout="wide"
            />

            {promoCards.length > 1 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {promoCards.slice(1).map((banner) => (
                  <PromoBannerCard
                    key={banner.id}
                    banner={banner}
                    lowestPrice={lowestPrice}
                    layout="compact"
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
