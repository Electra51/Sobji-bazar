import { Heart, ShoppingCart } from "lucide-react";
import Link from "next/link";

import AuthButtons from "@/components/auth/AuthButtons";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <div className="border-b bg-background">
      <div className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://i.ibb.co/GCBw69Z/Mask-group.png"
              alt="Sobji Bazar logo"
              className="h-10 w-10 object-contain"
            />
            <span className="font-bold italic text-foreground">
              SOBJI BAZAR
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Wishlist"
              className="hidden sm:inline-flex"
            >
              <Heart />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Cart">
              <ShoppingCart />
            </Button>
            <AuthButtons />
          </div>
        </div>
      </div>
    </div>
  );
}
