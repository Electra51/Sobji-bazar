import { Send } from "lucide-react";
import { type ReactNode } from "react";
import { FaFacebookF, FaInstagram, FaTwitter } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="mt-20 bg-primary px-4 py-10 text-primary-foreground sm:px-6 md:py-14 lg:px-8">
      <div className="mx-auto grid w-full max-w-360 gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <h3 className="mb-3 font-semibold">About Sobji Bazar</h3>
          <p className="text-sm leading-6 text-primary-foreground/90">
            This is a grocery store using Next.js, Tailwind CSS and PostgreSQL.
            Fresh and good fruits and vegetables are available here. Please
            follow us.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <a
              href="#"
              aria-label="Facebook"
              className="rounded-full p-2 transition-colors hover:bg-white/15"
            >
              <FaFacebookF className="size-4" />
            </a>
            <a
              href="#"
              aria-label="Twitter"
              className="rounded-full p-2 transition-colors hover:bg-white/15"
            >
              <FaTwitter className="size-4" />
            </a>
            <a
              href="#"
              aria-label="Instagram"
              className="rounded-full p-2 transition-colors hover:bg-white/15"
            >
              <FaInstagram className="size-4" />
            </a>
          </div>
        </div>

        <FooterColumn title="Public Api">
          <ul className="space-y-2 text-sm text-primary-foreground/90">
            <li>Documentation</li>
            <li>About</li>
            <li>FAQ &amp; Blogs</li>
            <li>Wishlist</li>
          </ul>
        </FooterColumn>

        <FooterColumn title="Services">
          <ul className="space-y-2 text-sm text-primary-foreground/90">
            <li>Order Tracking</li>
            <li>Grocery items</li>
            <li>Privacy Policy</li>
            <li>Terms &amp; Conditions</li>
          </ul>
        </FooterColumn>

        <FooterColumn title="Newsletter">
          <div className="flex flex-col gap-3">
            <Input
              type="email"
              placeholder="Enter email"
              aria-label="Email for newsletter"
              className="border-white/30 bg-white/10 text-primary-foreground placeholder:text-primary-foreground/60"
            />
            <Button
              type="button"
              variant="secondary"
              className="w-fit bg-white text-primary hover:bg-white/90"
            >
              <Send />
              Subscribe
            </Button>
          </div>
        </FooterColumn>
      </div>
    </footer>
  );
}
